import type { JobDetail, JobRequest, MyQuote, CustomerJob } from "@/types/job"
import type { JobStatus } from "@/constant/mainStatus"

// BASE URL
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1'

export type CreateJobResponse = {
   message: string
    job: JobRequest
}

export type GetJobsResponse = {
    jobs: JobRequest[]
    count: number | null
}

export type GetJobResponse = {
    job: JobRequest
}

export type GetJobDetailResponse = {
    job: JobDetail
    quote_count: number
    my_quote: MyQuote | null
}

export type GetCustomerJobsResponse = {
    jobs: CustomerJob[]; count: number | null
}


type ApiError = {
    error: string
}

// ----------------------------- HELPER ----------------------------------------------------
  /* 
    What: checks if response is ok, parses JSON, throws on error
    Why: every fetch call needs the same error checking logic this helper does it once -- used by all functions below
  */
async function handleResponse<T>(res: Response): Promise<T> {
  /* What: res.ok is true for status 200-299, false for 400+ errors
     Why:  fetch does NOT throw on 4xx/5xx — must check manually
  */
    if (!res.ok) {
        /*
          What: parse the error body the backend sends
         */
        const errorData: ApiError = await res.json()
        /*
          What: throw an Error with the backend message
          Why: the component's catch block receives this message and can show it to the user
        */
        throw new Error(errorData.error ?? 'Something went wrong')
    }

    /*
      What: parse and return the successful response as type T
      Why: T is a generic - caller decides what type comes back 
            loginUser<LoginResponse> -> returns LoginResponse
            registerResponse<RegisterResponse> -> returns RegisterResponse
    */

    return res.json() as Promise<T>
}


// -------------- INPUT TYPE ---------------------------------
  /**
   * What: what frontend sends when creating a job
   * Why: matches CreateJobRequestDTO on backend
   */
type CreateJobInput = {
    category_id: string
    title: string
    description: string
    city: string
    district?: string
    address?: string
    budget_min?: number
    budget_max?: number
    preferred_date?: string
    preferred_time?: string

}


// ------ CREATE JOB ---------------------------------------

export default async function createJob( data: CreateJobInput, token: string ): Promise<CreateJobResponse> {

    const response = await fetch(`${BASE_URL}/jobs`, {
        method: 'POST',
        headers: {
            'Content-Type' : 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data),

        credentials: 'include'
    })

    return handleResponse<CreateJobResponse>(response)
}

// --------------- GET ALL OPEN JOBS ------------------------

export async function getAllJobs(page: number = 1, limit: number = 10): Promise<GetJobsResponse> {

    const res = await fetch(`${BASE_URL}/jobs?page=${page}&limit=${limit}`, {
        method: 'GET',        
        credentials: 'include',
    })

    return handleResponse<GetJobsResponse>(res)
}

// --------- GET CUSTOMER'S OWN JOBS --------------------------

export async function getCustomerJobs(token: string): Promise<GetCustomerJobsResponse> {

    const res = await fetch(`${BASE_URL}/customer/jobs`, {
        method: 'GET',
        headers: {
            'Authorization' : `Bearer ${token}`
        },
        credentials: 'include',
    })

    return handleResponse<GetCustomerJobsResponse>(res)
}

// ------------- GET JOB BY ID -------------------------------

export async function getJobById(jobId: string, token: string): Promise<GetJobDetailResponse> {

    const res = await fetch(`${BASE_URL}/jobs/${jobId}`, {
        method: 'GET',
        headers: {
            'Authorization' : `Bearer ${token}`
        },

        credentials: 'include'
    })

    return handleResponse<GetJobDetailResponse>(res)
}


// -------------- SERVICE CATEGORIES -----------------------
export type Category = {
    id: string
    name: string
    slug: string
    icon_url: string
}

export type GetCategoriesResponse = {
    categories: Category[]
}

export async function getCategories(): Promise<GetCategoriesResponse> {
    const res = await fetch(`${BASE_URL}/category`, {
        method: 'GET',
        
        credentials: 'include'
    })

    return handleResponse<GetCategoriesResponse>(res)
}

export async function cancelJob(jobId: string, token: string): Promise<{ message: string}> {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}/cancel`, {
        method: 'PATCH',
        headers: {
            'Content-type' : 'application/json',
            'Authorization' : `Bearer ${token}`
        },
        credentials: 'include'
    })

    return handleResponse<{ message: string}>(res)
}


export type PhotoPhase = 'before' | 'after'

export type JobImage = {
    id: string
    image_url: string
    phase: PhotoPhase
    created_at: string
    visibility: 'public' | 'private'
    uploader_role: 'customer' | 'provider' | 'admin' | null
    can_delete: boolean          // true only for the person who uploaded it
}

export type PortfolioPhoto = {
    id: string
    image_url: string
    title: string
    city: string | null
    category_name: string | null
    completed_at: string | null
}

async function readError(res: Response): Promise<never> {
    const data = await res.json().catch(() => ({ error: 'Something went wrong' }))
    throw new Error(data.error ?? 'Something went wrong')
}

/**
 * Your createJob returns something with the new job in it. I don't know its exact shape,
 * so this accepts the common ones: { job: { id } } or { id } or { job_id }.
 * If it throws, console.log(res) in create_job and adjust this one function.
 */
export function getJobIdFromResponse(res: unknown): string {
    const r = res as { job?: { id?: string }; id?: string; job_id?: string } | null
    const id = r?.job?.id ?? r?.id ?? r?.job_id
    if (!id) throw new Error('Job was created but its id was not returned by the server')
    return id
}

export async function uploadJobImages(jobId: string, files: File[], token: string, phase: PhotoPhase = 'before'): Promise<void> {
    const form = new FormData()
    form.append('phase', phase)
    files.forEach(f => form.append('images', f))     // field name MUST match upload.array('images')

    const res = await fetch(`${BASE_URL}/jobs/${jobId}/images`, {
        method: 'POST',
        // NO 'Content-Type' here: the browser must set multipart/form-data with its own boundary
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
        body: form,
    })
    if (!res.ok) await readError(res)
}

/** Works WITHOUT a token too (public visitors get the public photos only). */
export async function getJobImages(jobId: string, token?: string | null): Promise<{ images: JobImage[]; isOwner: boolean }> {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}/images`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        credentials: 'include',
    })
    if (!res.ok) await readError(res)
    const data = await res.json()
    return { images: data.images, isOwner: !!data.is_owner }
}

/** Customer only: publish a photo (public) or hide it again (private). */
export async function setImageVisibility(jobId: string, imageId: string, visibility: 'public' | 'private', token: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}/images/${imageId}/visibility`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ visibility }),
    })
    if (!res.ok) await readError(res)
}

/** Public: finished-work photos of a provider that customers approved. */
export async function getProviderPortfolio(providerId: string): Promise<PortfolioPhoto[]> {
    const res = await fetch(`${BASE_URL}/providers/${providerId}/portfolio`)
    if (!res.ok) await readError(res)
    const data = await res.json()
    return data.photos
}

export async function deleteJobImage(jobId: string, imageId: string, token: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/jobs/${jobId}/images/${imageId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
    })
    if (!res.ok) await readError(res)
}
