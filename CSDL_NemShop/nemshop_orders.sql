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
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `status` varchar(50) NOT NULL,
  `address` text NOT NULL,
  `total` double NOT NULL,
  `createdAt` datetime DEFAULT CURRENT_TIMESTAMP,
  `shipping_fee` double DEFAULT '30000',
  `subtotal` double DEFAULT NULL,
  `notes` text,
  `discount_amount` int DEFAULT '0',
  `coupon_id` int DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT 'cod',
  `payment_status` varchar(50) DEFAULT 'pending',
  `transaction_ref` text,
  `total_amount` decimal(10,2) DEFAULT '0.00',
  `tracking_order` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,2,'delivered','Khối Tân Đồng, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',18030000,'2025-05-20 16:51:48',30000,18000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,'test092835'),(2,2,'cancelled','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',18030000,'2025-05-27 08:23:49',30000,18000000,NULL,0,NULL,'0799077168','Phanmanhtan2203@gmail.com','cod','pending',NULL,0.00,NULL),(3,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',9030000,'2025-05-27 09:06:27',30000,9000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,NULL),(4,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',9030000,'2025-05-27 09:06:49',30000,9000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,NULL),(5,2,'delivered','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',8930000,'2025-05-29 13:26:51',30000,9000000,NULL,100000,1,'0799077168','Phanmanhtan2203@gmail.com','cod','pending',NULL,0.00,NULL),(6,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',56030000,'2025-05-29 16:30:38',30000,56000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,NULL),(7,2,'cancelled','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',18030000,'2025-05-29 16:31:51',30000,18000000,NULL,0,NULL,'0799077168','Phanmanhtan2203@gmail.com','cod','pending',NULL,0.00,NULL),(9,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',9030000,'2025-05-29 16:37:47',30000,9000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(10,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',9030000,'2025-05-29 17:27:57',30000,9000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(11,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',9030000,'2025-05-29 17:33:22',30000,9000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(12,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',51030000,'2025-05-31 14:07:59',30000,51000000,NULL,0,NULL,'0799077168','Phanmanhtan2203@gmail.com','vnpay','pending',NULL,0.00,NULL),(13,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',51030000,'2025-05-31 14:12:52',30000,51000000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(14,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-05-31 14:16:24',30000,42000,NULL,0,NULL,'0799077168','Phanmanhtan2203@gmail.com','vnpay','pending',NULL,0.00,NULL),(15,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-05-31 14:20:48',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(16,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-05-31 14:22:14',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(17,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-05-31 14:25:17',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(18,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-05-31 14:26:44',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','vnpay','pending',NULL,0.00,NULL),(19,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-06-03 14:43:19',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,NULL),(20,2,'pending','34 Tân Lập 1, Thị Trấn Nghĩa Đàn, Nghĩa Đàn, Nghệ An',72000,'2025-06-03 14:43:53',30000,42000,NULL,0,NULL,'0799077168','Phantan@gmail.com','cod','pending',NULL,0.00,NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-06-03 21:55:36
