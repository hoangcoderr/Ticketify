FROM openjdk:17-jdk-slim
ARG JAR_FILE=target/*.jar
WORKDIR /app
COPY ${JAR_FILE} app.jar
# Cổng của NotificationService
EXPOSE 8004
ENTRYPOINT ["java", "-jar", "/app/app.jar"]