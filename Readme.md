# PS018: Real-Time Urban Ride Dispatch & Mobility Orchestration System

## UrbanGlide Mobility

A scalable, distributed, microservices-based ride-hailing backend platform designed to manage real-time ride bookings, driver allocation, trip tracking, and secure digital payments.

---

## 1. Project Overview

UrbanGlide Mobility is a real-time urban ride dispatch and mobility orchestration system that connects passengers with nearby drivers through an intelligent ride-booking platform.

The system follows a **Microservices Architecture**, where independent services handle ride management, driver administration, authentication, and payment processing.

It uses Spring Boot, Spring Cloud, Eureka Service Discovery, API Gateway, JWT Authentication, and client-side load balancing to provide scalability, security, and high availability.

### Business Objectives

- Match passengers with available nearby drivers.
- Manage ride bookings and trip status.
- Maintain driver availability and fleet information.
- Process digital payments securely.
- Enable real-time communication between microservices.
- Provide centralized routing through API Gateway.
- Support service discovery and load balancing.
- Maintain reliability under concurrent user requests.

---

## 2. System Architecture

The application consists of the following independent microservices:

| Microservice | Responsibility |
|---|---|
| API Gateway | Central entry point and request routing |
| Auth Service | User authentication and JWT generation |
| Eureka Server | Service registration and discovery |
| Ride Service | Ride booking and trip management |
| Driver Service | Driver registration and availability |
| Payment Service | Fare calculation and payment processing |

### Architecture Diagram

```text
                  CLIENT APPLICATION
                          |
                          |
                    API GATEWAY
                          |
             JWT Authentication / Routing
                          |
        +-----------------+-----------------+
        |                 |                 |
        v                 v                 v
    AUTH SERVICE     RIDE SERVICE      DRIVER SERVICE
        |                 |                 |
        |                 |                 |
        |                 +-----------------+
        |                   Driver Matching
        |                 |
        |                 v
        |            PAYMENT SERVICE
        |                 |
        +-----------------+
                          |
                   EUREKA SERVER
                 (Service Discovery)
```

### Inter-Service Communication

- Ride Service communicates with Driver Service to identify and allocate available drivers.
- Ride Service communicates with Payment Service to process fares after trip completion.
- API Gateway routes external client requests to the appropriate microservice.
- Eureka Server maintains the registry of active microservices.

---

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Backend | Java, Spring Boot |
| Microservices | Spring Cloud |
| Service Discovery | Netflix Eureka |
| API Routing | Spring Cloud Gateway |
| Security | Spring Security, JWT |
| Inter-Service Communication | OpenFeign / REST APIs |
| Load Balancing | Spring Cloud LoadBalancer |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Build Tool | Maven |
| Testing | JUnit, Mockito, Postman |
| Version Control | Git, GitHub |

---

## 4. Microservices Description

### 4.1 Auth Service

Responsible for user authentication and authorization.

**Features:**
- User registration and login.
- Password encryption using BCrypt.
- JWT token generation.
- JWT token validation.
- Role-based access control.
- Secure access to protected endpoints.

### 4.2 Ride Service

Responsible for passenger ride bookings and trip lifecycle management.

**Features:**
- Create ride bookings.
- Request nearby available drivers.
- Allocate drivers to passengers.
- Track ride status.
- Update trip status.
- Calculate ride fares.
- Trigger payment processing after trip completion.

**Ride Lifecycle:**

```text
REQUESTED
    |
    v
DRIVER_ASSIGNED
    |
    v
ACCEPTED
    |
    v
IN_PROGRESS
    |
    v
COMPLETED
    |
    v
PAYMENT_PENDING
    |
    v
PAID
```

Additional terminal states can include CANCELLED and FAILED.

### 4.3 Driver Service

Responsible for managing the driver fleet and driver availability.

**Features:**
- Driver registration.
- Update driver details.
- Manage driver availability.
- Maintain driver location.
- Find nearby available drivers.
- Assign drivers to rides.
- Update driver status.

### 4.4 Payment Service

Responsible for handling digital fare processing.

**Features:**
- Receive payment requests from Ride Service.
- Calculate and validate ride fares.
- Process digital payments.
- Maintain payment transaction records.
- Track payment status.
- Handle failed transactions.
- Prevent duplicate payment processing through idempotency.

### 4.5 Eureka Server

Provides centralized service registration and discovery.

**Features:**
- Register microservices.
- Maintain service instances.
- Discover available services.
- Monitor service registration and heartbeat status.
- Support service-to-service communication.

### 4.6 API Gateway

Acts as the single entry point for all client requests.

**Features:**
- Route requests to appropriate services.
- Validate JWT tokens.
- Apply authentication and authorization.
- Enable load-balanced routing.
- Centralize cross-cutting concerns.

---

## 5. Project Structure

```text
UrbanGlide-Mobility/
│
├── api-gateway/
│   ├── src/
│   └── pom.xml
│
├── auth-service/
│   ├── src/
│   └── pom.xml
│
├── eureka-server/
│   ├── src/
│   └── pom.xml
│
├── ride-service/
│   ├── src/
│   └── pom.xml
│
├── driver-service/
│   ├── src/
│   └── pom.xml
│
├── payment-service/
│   ├── src/
│   └── pom.xml
│
├── screenshots/
│
├── docker-compose.yml
│
└── README.md
```

Each microservice maintains its own application configuration, business logic, controllers, repositories, entities, and database configuration as required.

---

## 6. API Endpoints

The following endpoints represent the proposed API structure. Actual paths may vary depending on implementation.

### Authentication Service

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate user |
| GET | `/auth/validate` | Validate JWT token |

### Ride Service

| Method | Endpoint | Description |
|---|---|---|
| POST | `/rides` | Create a ride |
| GET | `/rides/{id}` | Get ride details |
| GET | `/rides/user/{userId}` | Get user rides |
| PUT | `/rides/{id}/status` | Update ride status |
| POST | `/rides/{id}/complete` | Complete a ride |
| POST | `/rides/{id}/cancel` | Cancel a ride |

### Driver Service

| Method | Endpoint | Description |
|---|---|---|
| POST | `/drivers` | Register driver |
| GET | `/drivers/{id}` | Get driver details |
| GET | `/drivers/available` | Get available drivers |
| PUT | `/drivers/{id}/availability` | Update availability |
| PUT | `/drivers/{id}/location` | Update driver location |

### Payment Service

| Method | Endpoint | Description |
|---|---|---|
| POST | `/payments` | Process payment |
| GET | `/payments/{id}` | Get payment details |
| GET | `/payments/ride/{rideId}` | Get ride payment |
| PUT | `/payments/{id}/status` | Update payment status |

---

## 7. Security Implementation

UrbanGlide implements JWT-based authentication using Spring Security.

### Authentication Workflow

1. User submits login credentials.
2. Auth Service validates credentials.
3. Password is verified using BCrypt.
4. Auth Service generates a signed JWT.
5. Client sends the JWT in subsequent requests.
6. API Gateway validates the token.
7. Authorized requests are routed to the respective microservice.

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

Security considerations:
- Password hashing using BCrypt.
- JWT signature validation.
- Token expiration.
- Role-based authorization.
- Secure API access.
- HTTPS for production communication.
- Secrets stored outside source code.

---

## 8. Service Discovery and Load Balancing

### Eureka Service Discovery

All microservices register themselves with the Eureka Server.

Example service registration:

```yaml
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
```

### API Gateway Routing

Example load-balanced routing configuration:

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: ride-service
              uri: lb://RIDE-SERVICE
              predicates:
                - Path=/rides/**
```

The `lb://` URI enables service discovery and client-side load balancing through Spring Cloud LoadBalancer.

---

## 9. Database Design

Each business microservice can maintain its own database to achieve service independence.

| Service | Database | Main Entities |
|---|---|---|
| Auth Service | auth_db | User |
| Ride Service | ride_db | Ride |
| Driver Service | driver_db | Driver |
| Payment Service | payment_db | Payment |

### Main Entities

**User**
- userId
- name
- email
- password
- role

**Ride**
- rideId
- passengerId
- driverId
- pickupLocation
- dropLocation
- fare
- status
- createdAt

**Driver**
- driverId
- name
- vehicleNumber
- availabilityStatus
- latitude
- longitude

**Payment**
- paymentId
- rideId
- amount
- paymentMethod
- transactionId
- paymentStatus

---

## 10. Application Configuration

Each service should use its own port and database configuration.

| Service | Port |
|---|---:|
| Eureka Server | 8761 |
| API Gateway | 8080 |
| Auth Service | 8081 |
| Ride Service | 8082 |
| Driver Service | 8083 |
| Payment Service | 8084 |

Example MySQL configuration:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ride_db
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Configure the appropriate database name for each service.

---

## 11. Installation and Execution

### Prerequisites

Install the following:

- Java 21 or compatible configured Java version.
- Maven.
- MySQL Server.
- Git.
- Postman.
- IDE (Spring Tool Suite / IntelliJ IDEA / VS Code).

### Step 1: Clone Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd UrbanGlide-Mobility
```

### Step 2: Configure MySQL

Create the required databases:

```sql
CREATE DATABASE auth_db;
CREATE DATABASE ride_db;
CREATE DATABASE driver_db;
CREATE DATABASE payment_db;
```

Configure database credentials through environment variables or local configuration.

### Step 3: Build Microservices

Run the following command inside each service directory:

```bash
mvn clean install
```

### Step 4: Start Services

Start services in the following order:

1. Eureka Server.
2. Auth Service.
3. Driver Service.
4. Payment Service.
5. Ride Service.
6. API Gateway.

### Step 5: Verify Eureka Dashboard

Open:

```text
http://localhost:8761
```

Verify that all microservices are registered and available.

### Step 6: Access API Gateway

```text
http://localhost:8080
```

Send API requests through the Gateway instead of accessing individual microservices directly.

---

## 12. Testing

Testing is performed to validate service functionality, security, communication, and reliability.

### Functional Testing

- User registration and login.
- JWT token generation and validation.
- Ride creation.
- Driver allocation.
- Driver availability updates.
- Ride status transitions.
- Payment processing.

### Integration Testing

- Ride Service to Driver Service communication.
- Ride Service to Payment Service communication.
- API Gateway routing.
- Eureka service registration.
- JWT validation through API Gateway.

### Load and Reliability Testing

- Concurrent ride booking requests.
- Multiple driver location updates.
- Driver acceptance response time.
- Payment request handling.
- Service instance failure and recovery.
- Load balancing across multiple instances.

Tools: Postman, JUnit, Mockito, and Apache JMeter.

---

## 13. Deployment

The application can be containerized using Docker and deployed using Docker Compose or a cloud-based container platform.

### Deployment Components

- API Gateway container.
- Auth Service container.
- Eureka Server container.
- Ride Service container.
- Driver Service container.
- Payment Service container.
- MySQL database containers or managed databases.

### Docker Commands

Build an individual service image:

```bash
docker build -t ride-service .
```

Run a container:

```bash
docker run -p 8082:8082 ride-service
```

Start the complete application using Docker Compose:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker ps
```

---

## 14. High Availability and Scalability

The architecture supports scalability and resilience through:

- Independent microservice deployment.
- Multiple instances of individual services.
- Eureka-based service discovery.
- Client-side load balancing.
- Health monitoring.
- Configurable connection timeouts.
- Resilience patterns such as circuit breakers and retries.
- Stateless JWT-based authentication.
- Independent database ownership.

For production-grade high availability, Eureka should run with peer replicas, databases should use appropriate replication and backups, and critical services should be deployed across multiple availability zones.

Real-time driver location updates can be extended using WebSocket or a messaging platform such as Apache Kafka.

---

## 15. Expected Outcomes

The UrbanGlide Mobility system aims to provide:

1. Efficient passenger-driver matching.
2. Reliable ride booking and tracking.
3. Centralized driver fleet management.
4. Secure digital fare processing.
5. JWT-protected microservice communication.
6. Dynamic service discovery.
7. Load-balanced API requests.
8. Independent service scalability.
9. Reliable operation under concurrent workloads.

---

## 16. Future Enhancements

- GPS-based nearest-driver matching using geospatial indexing.
- WebSocket-based live ride tracking.
- Dynamic pricing based on demand.
- Kafka-based asynchronous event processing.
- Redis caching for driver locations.
- Prometheus and Grafana monitoring.
- Distributed tracing using OpenTelemetry.
- Automated CI/CD deployment pipelines.
- Integration with real payment gateways.
- Passenger and driver mobile applications.

---

## 17. Contributors

**Project:** PS018 – Real-Time Urban Ride Dispatch & Mobility Orchestration System

**Organization:** UrbanGlide Mobility

**Architecture:** Spring Boot Microservices

**Project Domain:** Ride-Hailing and Urban Mobility

---

## License

This project is developed for academic and educational purposes.
