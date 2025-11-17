FROM openjdk:17-jdk-slim
ARG JAR_FILE=target/*.jar
WORKDIR /app
COPY ${JAR_FILE} app.jar
# Cổng của OrderService
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "/app/app.jar"]