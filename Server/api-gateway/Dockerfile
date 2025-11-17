# Sử dụng base image Java 17 slim
FROM openjdk:17-jdk-slim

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