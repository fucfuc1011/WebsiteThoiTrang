-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: nemshop
-- ------------------------------------------------------
-- Server version	9.3.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orderId` int NOT NULL,
  `productId` int NOT NULL,
  `quantity` int NOT NULL,
  `size` varchar(50) DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `orderId` (`orderId`),
  KEY `productId` (`productId`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`),
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`productId`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,1,'S','Đen'),(2,2,1,1,' \"M\"','[\"Đen\"'),(3,3,2,1,'[\"S\"]','[\"Be\"]'),(4,4,2,1,'[\"S\"]','[\"Be\"]'),(5,5,2,1,'[\"S\"]','[\"Be\"]'),(6,6,3,2,'[\"39\"]','[\"Trắng\"]'),(7,7,1,1,'[\" \\\"M\\\"\"]','[\"[\\\"Đen\\\"\"]'),(9,9,2,1,'[\"[\\\"S\\\"]\"]','[\"[\\\"Be\\\"]\"]'),(10,10,2,1,'[\"[\\\"S\\\"]\"]','[\"[\\\"Be\\\"]\"]'),(11,11,2,1,'[\"[\\\"S\\\"]\"]','[\"[\\\"Be\\\"]\"]'),(12,12,2,1,'[\"[\\\"S\\\"]\"]','[\"[\\\"Be\\\"]\"]'),(13,12,18,1,'[\"M\"]','[\"Xanh LV\"]'),(14,13,2,1,'[\"[\\\"S\\\"]\"]','[\"[\\\"Be\\\"]\"]'),(15,13,18,1,'[\"M\"]','[\"Xanh LV\"]'),(16,14,18,1,'[\"M\"]','[\"Xanh LV\"]'),(17,15,18,1,'[\"M\"]','[\"Xanh LV\"]'),(18,16,18,1,'[\"M\"]','[\"Xanh LV\"]'),(19,17,18,1,'[\"M\"]','[\"Xanh LV\"]'),(20,18,18,1,'[\"M\"]','[\"Xanh LV\"]'),(21,19,18,1,'[\"M\"]','[\"Xanh LV\"]'),(22,20,18,1,'[\"M\"]','[\"Xanh LV\"]');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-06-03 21:55:35
