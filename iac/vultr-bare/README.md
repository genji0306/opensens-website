# vultr-bare

OpenTofu project that provisions a single Vultr bare metal server via the
[`vultr/vultr`](https://registry.terraform.io/providers/vultr/vultr/latest/docs)
provider. [`vultr-cli`](https://github.com/vultr/vultr-cli) is used alongside
it to look up region/plan/OS/SSH-key ids before they're plugged into
`terraform.tfvars`.

## Prerequisites

- [OpenTofu](https://opentofu.org/docs/intro/install/) >= 1.6
- [`vultr-cli`](https://github.com/vultr/vultr-cli#installation)
- A Vultr API key (Account > API in the control panel)

Export the API key for both tools:

```sh
export VULTR_API_KEY="your-api-key"
```

## Look up ids with vultr-cli

```sh
vultr-cli regions list
vultr-cli bare-metal plans list
vultr-cli os list
vultr-cli ssh-key list          # existing keys, or let this project create one for you
```

## Configure

```sh
cp terraform.tfvars.example terraform.tfvars
$EDITOR terraform.tfvars
```

`vultr_api_key` is read from `VULTR_API_KEY` automatically by the provider,
so you generally don't need to set it in `terraform.tfvars` — leave it unset
there and exported in your shell instead.

## Provision

```sh
tofu init
tofu plan
tofu apply
```

## Outputs

`main_ip`, `v6_main_ip`, and `status` are printed after apply. Fetch the
generated root password (if the image uses one) with:

```sh
tofu output -raw default_password
```

## Tear down

```sh
tofu destroy
```

## Layout

| File                       | Purpose                                   |
|-----------------------------|--------------------------------------------|
| `versions.tf`               | OpenTofu + provider version constraints   |
| `providers.tf`              | Vultr provider configuration              |
| `variables.tf`              | Inputs (region, plan, OS, SSH keys, ...)  |
| `main.tf`                   | Bare metal server (+ optional SSH key)    |
| `outputs.tf`                | IPs, status, default password             |
| `terraform.tfvars.example`  | Starter values, copy to `terraform.tfvars`|
