# Sử dụng base image Java 17 slim
#FROM openjdk:17-jdk-slim
FROM eclipse-temurin:17-jdk-alpine

# Biến ARG để build Maven có thể truyền vào tên file JAR
ARG JAR_FILE=target/*.jar

# Thiết lập thư mục làm việc
WORKDIR /app

# Sao chép file JAR đã build của api-gateway
COPY ${JAR_FILE} app.jar

# Mở cổng 8000 mà Gateway đang lắng nghe
EXPOSE 8000

# Lệnh để chạy ứng dụng
ENTRYPOINT ["java", "-jar", "/app/app.jar"]