variable "vultr_api_key" {
  description = "Vultr API key (Account > API in the Vultr control panel). Prefer the VULTR_API_KEY env var over setting this directly."
  type        = string
  sensitive   = true
}

variable "label" {
  description = "Label shown for the server in the Vultr control panel."
  type        = string
  default     = "vultr-bare"
}

variable "hostname" {
  description = "Hostname assigned to the server."
  type        = string
  default     = "vultr-bare"
}

variable "region" {
  description = "Vultr region id, e.g. \"sgp\", \"nrt\", \"lax\". Run `vultr-cli regions list` to see options for your account/plan."
  type        = string
}

variable "plan" {
  description = "Vultr bare metal plan id, e.g. \"vbm-4c-32gb\". Run `vultr-cli bare-metal plans list` to see options."
  type        = string
}

variable "os_id" {
  description = "Vultr OS id to install, e.g. 387 for Ubuntu 22.04. Run `vultr-cli os list` to see options. Ignored if snapshot_id, app_id, image_id, or iso_id is set."
  type        = number
  default     = 387
}

variable "snapshot_id" {
  description = "Optional Vultr snapshot id to deploy from instead of os_id."
  type        = string
  default     = ""
}

variable "app_id" {
  description = "Optional Vultr marketplace application id to deploy instead of os_id."
  type        = number
  default     = null
}

variable "ssh_key_ids" {
  description = "Existing Vultr SSH key ids to install on the server. Run `vultr-cli ssh-key list` to see options."
  type        = list(string)
  default     = []
}

variable "ssh_public_key_path" {
  description = "Optional path to a local SSH public key file to upload and register as a new Vultr SSH key. Leave empty to skip."
  type        = string
  default     = ""
}

variable "enable_ipv6" {
  description = "Whether to enable IPv6 on the server."
  type        = bool
  default     = true
}

variable "activation_email" {
  description = "Whether Vultr should send the activation email once the server is ready."
  type        = bool
  default     = false
}

variable "tags" {
  description = "Tags applied to the server."
  type        = list(string)
  default     = []
}

variable "user_data" {
  description = "Optional cloud-init user data script run on first boot."
  type        = string
  default     = ""
}
