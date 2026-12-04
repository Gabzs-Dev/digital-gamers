# Infraestrutura como Código — Digital Gamers

## 1. Objetivo

Esta etapa tem como objetivo estruturar e automatizar a infraestrutura do projeto Digital Gamers, utilizando ferramentas de Infraestrutura como Código (IaC), gerenciamento de configuração e orquestração de contêineres.

## 2. Ferramentas utilizadas

- **Terraform:** declaração e provisionamento de recursos Docker.
- **Ansible:** automação da preparação de um ambiente Linux.
- **Docker:** construção e execução da imagem da aplicação.
- **Kubernetes:** gerenciamento dos contêineres, disponibilidade e escalabilidade.

## 3. Estrutura do projeto

Os arquivos de infraestrutura foram organizados em três diretórios:

- `infrastructure/terraform`: configurações de provisionamento.
- `infrastructure/ansible`: inventário e automação do ambiente.
- `infrastructure/kubernetes`: manifestos de configuração e execução da aplicação.

## 4. Terraform

Foi criada uma configuração para construir a imagem Docker, provisionar uma rede e executar um contêiner do Digital Gamers.

O Terraform permite versionar a infraestrutura, reproduzir configurações e realizar a destruição controlada dos recursos gerenciados.

## 5. Ansible

Foi desenvolvido um playbook para automatizar a preparação de um ambiente Ubuntu, incluindo a instalação e inicialização do Docker.

## 6. Kubernetes

A aplicação foi representada por meio dos seguintes recursos:

- ConfigMap: centralização das configurações.
- Deployment: gerenciamento das réplicas.
- Service: disponibilização da aplicação.
- Horizontal Pod Autoscaler: escalabilidade horizontal automática.

## 7. Escalabilidade e disponibilidade

Foi definida uma configuração inicial de uma réplica, com possibilidade de expansão para até dez réplicas.

A simulação de escalabilidade considera os seguintes cenários:

- 1 réplica: execução inicial.
- 3 réplicas: expansão da capacidade.
- 10 réplicas: capacidade máxima configurada.

O conceito de self-healing permite que o Kubernetes tente manter a quantidade desejada de Pods, enquanto o auto-scaling permite ajustar automaticamente essa quantidade conforme a demanda e as métricas disponíveis.

## 8. Conclusão

A implementação demonstra como Terraform, Ansible, Docker e Kubernetes podem trabalhar em conjunto para estruturar uma infraestrutura automatizada, padronizada e escalável para o projeto Digital Gamers.