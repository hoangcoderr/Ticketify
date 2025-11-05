# Sử dụng base image Java 17 slim (nhẹ hơn)
#FROM openjdk:17-jdk-slim
FROM eclipse-temurin:17-jdk-alpine

# Biến ARG để build Maven có thể truyền vào tên file JAR (tùy chọn)
ARG JAR_FILE=target/*.jar

# Thiết lập thư mục làm việc bên trong container
WORKDIR /app

# Sao chép file JAR đã được build bởi Maven vào container
COPY ${JAR_FILE} app.jar

# Mở cổng 8081 mà EventService đang lắng nghe
EXPOSE 8081

# Lệnh để chạy ứng dụng khi container khởi động
ENTRYPOINT ["java", "-jar", "/app/app.jar"]