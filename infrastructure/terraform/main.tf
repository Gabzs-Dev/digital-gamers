
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

# Construção da imagem da aplicação
resource "docker_image" "digital_gamers" {
  name = var.image_name

  build {
    context = "${path.module}/../../"
  }
}

# Rede para a aplicação
resource "docker_network" "digital_gamers_network" {
  name = "digital-gamers-network"
}

# Contêiner da aplicação
resource "docker_container" "digital_gamers" {
  name  = "digital-gamers-terraform"
  image = docker_image.digital_gamers.image_id

  ports {
    internal = 80
    external = var.external_port
  }

  networks_advanced {
    name = docker_network.digital_gamers_network.name
  }
}
