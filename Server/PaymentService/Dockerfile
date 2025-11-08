#FROM openjdk:17-jdk-slim
FROM eclipse-temurin:17-jdk-alpine
ARG JAR_FILE=target/*.jar
WORKDIR /app
COPY ${JAR_FILE} app.jar

# Cổng của PaymentService
EXPOSE 8083

# Sử dụng JAVA_OPTS từ environment variable
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]