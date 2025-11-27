variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP Region"
  type        = string
  default     = "asia-northeast1"
}

variable "basic_auth_user" {
  description = "Basic auth username"
  type        = string
  sensitive   = true
}

variable "basic_auth_password" {
  description = "Basic auth password"
  type        = string
  sensitive   = true
}

variable "gemini_api_key" {
  description = "Gemini API Key"
  type        = string
  sensitive   = true
}
