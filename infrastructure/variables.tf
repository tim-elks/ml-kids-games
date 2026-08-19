variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "Application name prefix for all resources"
  type        = string
  default     = "ml-kids-games"
}

variable "backend_image" {
  description = "Full ECR image URI for the backend (set by CI/CD)"
  type        = string
  default     = ""
}

variable "backend_cpu" {
  description = "ECS task CPU units (256 = 0.25 vCPU)"
  type        = number
  default     = 256
}

variable "backend_memory" {
  description = "ECS task memory in MiB"
  type        = number
  default     = 512
}
