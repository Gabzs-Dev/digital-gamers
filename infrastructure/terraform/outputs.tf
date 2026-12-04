
output "container_name" {
  description = "Nome do contêiner criado"
  value       = docker_container.digital_gamers.name
}

output "application_url" {
  description = "Endereço local da aplicação"
  value       = "http://localhost:${var.external_port}"
}

output "docker_network" {
  description = "Rede Docker criada"
  value       = docker_network.digital_gamers_network.name
}
