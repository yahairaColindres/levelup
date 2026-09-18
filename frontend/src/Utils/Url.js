const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:3001')
export const BACKEND = BASE_URL
export const API = `${BASE_URL}/api`

export function UrlCustomer ()               { return `${API}/Costumer` }
export function UrlCustomerById (id)         { return `${API}/Costumer/${id}` }
export function UrlByCategory ()             { return `${API}/category` }
export function UrlCategoryById (id)         { return `${API}/category/${id}` }
export function UrlEquipment ()              { return `${API}/equipment` }
export function UrlEquipmentById (id)        { return `${API}/equipment/${id}` }
export function UrlDiagnosis ()              { return `${API}/diagnosis` }
export function UrlDiagnosisById (id)        { return `${API}/diagnosis/${id}` }
export function UrlEquipmentType ()          { return `${API}/equipmentType` }
export function UrlEquipmentTypeById (id)    { return `${API}/equipmentType/${id}` }
export function UrlEquipmentModel ()         { return `${API}/equipmentModel` }
export function UrlEquipmentModelById (id)   { return `${API}/equipmentModel/${id}` }
export function UrlUploadClient ()           { return `${API}/upload/client` }
export function UrlBrands ()                 { return `${API}/brands` }
export function UrlBrandsById (id)           { return `${API}/brands/${id}` }
export function UrlReportsStats ()           { return `${API}/reports/stats` }

// Legacy aliases
export function Url1 ()             { return `${API}/equipment` }
export function UrlByName ()        { return `${API}/equipment/` }
export function UrlByNameCustomer() { return `${API}/Costumer?search=` }

