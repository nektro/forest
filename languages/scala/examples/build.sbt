ThisBuild / scalaVersion := "3.7.4"
ThisBuild / organization := "org.example"

lazy val core = (project in file("core"))
  .settings(
    name := "core",
    libraryDependencies ++= Seq(
      "org.typelevel" %% "cats-core" % "2.13.0",
      "org.scalameta" %% "munit" % "1.2.1" % Test,
    ),
  )

lazy val root = (project in file("."))
  .aggregate(core)
  .settings(publish / skip := true)
