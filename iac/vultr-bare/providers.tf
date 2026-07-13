provider "vultr" {
  api_key     = var.vultr_api_key
  rate_limit  = 500
  retry_limit = 3
}
