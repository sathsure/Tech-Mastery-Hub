# Terraform & IaC — Cheat Sheet

> **In one line:** describe your cloud setup in code files; Terraform works out what to create, change or delete to match them.

## Infrastructure as code

- Repeatable setup with different inputs for each environment.
- Changes are reviewed like code and kept in Git history.
- No manual clicking in the console; quick rebuild after a disaster.
- **Declarative** — you say *what* you want; Terraform figures out *how*.
- Terraform (any cloud) vs CloudFormation (AWS only) vs Ansible (mainly configures servers).

> **Example** Review a proposed network change alongside the service that needs it. The team can see and discuss both changes before release.

## Providers, resources, variables and outputs

```hcl
provider "aws" { region = "ap-south-1" }

variable "env" { type = string }

resource "aws_s3_bucket" "logs" {
  bucket = "${var.env}-app-logs"
}

output "bucket_name" { value = aws_s3_bucket.logs.bucket }
```
- **Provider** — plugin that talks to a cloud (AWS, Azure, GCP).
- **Resource** — something to create (a bucket, a server).
- **Data source** — read something that already exists.
- **Variable** — an input. **Output** — a value to show or pass on. **Locals** — helper values.
- **Module** — a reusable folder of Terraform code.

> **Example** A module can provision separate buckets for staging and production by accepting a unique name for each environment.

## Init, plan and apply

1. `terraform init` — download providers, connect to the state backend.
2. `terraform plan` — show what will change (review this!).
3. `terraform apply` — make the changes.
4. `terraform destroy` — delete everything it manages.

> **Example** A plan shows a database replacement where a resize was expected. Stop before applying and check why the provider requires replacement.

## State and locking

- The **state file** records which real resources belong to which code.
- Keep it **remote** (S3, Terraform Cloud) so the team shares one copy.
- **Locking** stops two people applying at the same time.
- It can contain secrets → encrypt it and limit access.
- Useful commands: `state list`, `state mv` (rename), `import` (adopt an existing resource).

> **Example** Two engineers update the same environment. A remote backend that supports locking prevents overlapping writes to the same state.

## Configuration drift

Someone changed the cloud by hand. `terraform plan` shows the difference; apply to fix it, or update the code to match.

> **Example** A console edit changes an instance size. The next plan shows the mismatch. Decide which value is intended before reconciling it.

## Isolating environments

- Separate folders (and separate state) for dev / staging / prod — most common.
- Or **workspaces**: same code, separate state.

> **Example** Keep staging and production state separate. Reuse a network module with different inputs for each environment.

## Terraform in a pipeline

Pull request → `fmt` + `validate` + `plan` (posted for review) → merge → `apply`.
- Scan code for security issues (tfsec, Checkov).

> **Example** A pull request runs validation and shows a plan. A controlled release job applies the reviewed change.
