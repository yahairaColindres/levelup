const API = 'http://localhost:3001/api'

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

// Legacy aliases
export function Url1 ()             { return `${API}/equipment` }
export function UrlByName ()        { return `${API}/equipment/` }
export function UrlByNameCustomer() { return `${API}/Costumer?search=` }
