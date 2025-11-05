#FROM openjdk:17-jdk-slim
FROM eclipse-temurin:17-jdk-alpine
ARG JAR_FILE=target/*.jar
WORKDIR /app
COPY ${JAR_FILE} app.jar
# Cổng của Eureka Server
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "/app/app.jar"]