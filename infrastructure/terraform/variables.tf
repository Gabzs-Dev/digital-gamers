
variable "image_name" {
  description = "Nome e versão da imagem Docker"
  type        = string
  default     = "digital-gamers:1.0.0"
}

variable "external_port" {
  description = "Porta externa da aplicação"
  type        = number
  default     = 8081
}
