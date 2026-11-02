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

# Stage 2: Minimal glibc Runtime (Ubuntu LTS - eliminates Alpine musl jemalloc SIGSEGV for DuckDB JNI)
FROM eclipse-temurin:21-jre-jammy
WORKDIR /application

# Install curl for container healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Create non-privileged user and application directories with proper permissions
RUN groupadd -r ushdrat && useradd -r -g ushdrat -d /application ushdrat && \
    mkdir -p /application/vaults/default /application/uploads /tmp/duckdb_spill && \
    chown -R ushdrat:ushdrat /application /tmp/duckdb_spill

# Copy layered Spring Boot artifacts with user ownership
COPY --chown=ushdrat:ushdrat --from=builder /workspace/app/target/extracted/dependencies/ ./
COPY --chown=ushdrat:ushdrat --from=builder /workspace/app/target/extracted/spring-boot-loader/ ./
COPY --chown=ushdrat:ushdrat --from=builder /workspace/app/target/extracted/snapshot-dependencies/ ./
COPY --chown=ushdrat:ushdrat --from=builder /workspace/app/target/extracted/application/ ./

# Switch to non-privileged runtime user
USER ushdrat:ushdrat

# Container JVM Ergonomics & Memory Budgeting:
# Capping JVM heap to 60% of container memory leaves remaining 40% for DuckDB JNI native C++ off-heap allocations
ENV JAVA_OPTS="-XX:MaxRAMPercentage=60.0 -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError"

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health/readiness || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS org.springframework.boot.loader.launch.JarLauncher"]

