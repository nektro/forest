job "cache" {
  datacenters = ["dc1"]
  type        = "service"

  group "redis" {
    count = 3

    network {
      port "db" {
        to = 6379
      }
    }

    task "redis" {
      driver = "docker"

      config {
        image = "redis:7"
        ports = ["db"]
      }

      template {
        destination = "local/redis.conf"
        data        = <<EOH
maxmemory {{ env "NOMAD_MEMORY_LIMIT" }}mb
appendonly yes
EOH
      }

      resources {
        cpu    = 500
        memory = 256
      }
    }
  }
}
