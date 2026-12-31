FROM node:26.15.1-slim AS ui
WORKDIR /shop
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY angular.json tsconfig.json ./
COPY ui ui
RUN npm run build

FROM maven:3.10.3-eclipse-temurin-27 AS api
WORKDIR /shop
COPY pom.xml ./
COPY src src
COPY --from=ui /shop/dist dist
RUN mvn -B package

FROM eclipse-temurin:27-jre
WORKDIR /shop
COPY --from=api /shop/target/checkout-1.0.jar app.jar
ENV SERVER_ADDRESS=0.0.0.0
USER 10001:10001
EXPOSE 8788
ENTRYPOINT ["java","-jar","app.jar"]
