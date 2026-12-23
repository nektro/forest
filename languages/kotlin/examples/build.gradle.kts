plugins {
    kotlin("jvm") version "2.2.0"
    alias(libs.plugins.serialization) apply false
    `java-library`
}

group = "com.example"
version = "1.0-SNAPSHOT"

val ktorVersion: String by project

dependencies {
    implementation("io.ktor:ktor-server-core:$ktorVersion")
    testImplementation(kotlin("test"))
}

kotlin {
    jvmToolchain(21)
}

tasks.withType<Test>().configureEach {
    useJUnitPlatform()
    maxParallelForks = (Runtime.getRuntime().availableProcessors() / 2).coerceAtLeast(1)
}

tasks.register<Copy>("docs") {
    from("src/docs") { include("**/*.md") }
    into(layout.buildDirectory.dir("docs"))
}
