# Stage 1: Build & Package via Maven
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /workspace/app

# Cache Maven dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Compile and package application
COPY src src
RUN mvn clean package -DskipTests -B

# Extract layered Spring Boot jar for optimized container caching
RUN java -Djarmode=layertools -jar target/*.jar extract --destination target/extracted

# Stage 2: Minimal Distroless / Alpine Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /application

# Install glibc/libstdc++ compatibility libraries required by DuckDB native JNI binary
RUN apk add --no-cache libc6-compat libstdc++

# Run as non-privileged system user
RUN addgroup -S ushdrat && adduser -S ushdrat -G ushdrat
USER ushdrat:ushdrat

# Create application vault directories
RUN mkdir -p /application/vaults/default /application/uploads /tmp/duckdb_spill

# Copy layered Spring Boot artifacts
COPY --from=builder /workspace/app/target/extracted/dependencies/ ./
COPY --from=builder /workspace/app/target/extracted/spring-boot-loader/ ./
COPY --from=builder /workspace/app/target/extracted/snapshot-dependencies/ ./
COPY --from=builder /workspace/app/target/extracted/application/ ./

# Container JVM Ergonomics & Memory Budgeting:
# Capping JVM heap to 60% of container memory leaves remaining 40% for DuckDB JNI native C++ off-heap allocations
ENV JAVA_OPTS="-XX:MaxRAMPercentage=60.0 -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError"

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -q --spider http://localhost:8080/actuator/health/readiness || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS org.springframework.boot.loader.launch.JarLauncher"]

