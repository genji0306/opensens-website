locals {
  create_ssh_key = var.ssh_public_key_path != ""
  ssh_key_ids    = local.create_ssh_key ? concat(var.ssh_key_ids, [vultr_ssh_key.this[0].id]) : var.ssh_key_ids
}

resource "vultr_ssh_key" "this" {
  count   = local.create_ssh_key ? 1 : 0
  name    = "${var.label}-key"
  ssh_key = file(var.ssh_public_key_path)
}

resource "vultr_bare_metal_server" "this" {
  label    = var.label
  hostname = var.hostname
  region   = var.region
  plan     = var.plan

  os_id       = var.snapshot_id == "" && var.app_id == null ? var.os_id : null
  snapshot_id = var.snapshot_id != "" ? var.snapshot_id : null
  app_id      = var.app_id

  ssh_key_ids      = local.ssh_key_ids
  enable_ipv6      = var.enable_ipv6
  activation_email = var.activation_email
  tags             = var.tags
  user_data        = var.user_data != "" ? var.user_data : null
}
