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
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL,
  `google_id` varchar(255) DEFAULT NULL,
  `phone_number` varchar(50) DEFAULT NULL,
  `createdAt` datetime DEFAULT NULL,
  `claimed_coupons` text,
  `image` text,
  `is_locked` tinyint(1) DEFAULT '0',
  `locked_until` text,
  `total_spent` decimal(15,2) DEFAULT '0.00',
  `is_vip` tinyint(1) DEFAULT '0',
  `twoFactorEnabled` tinyint(1) DEFAULT '0',
  `twoFactorSecret` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin@xyz.com','$2b$10$/eE3fWQ9PRNPv/1.GlkXA.hPy1sEzZAtfY94W6IsCivmmsUSMnA7O','admin',NULL,NULL,NULL,NULL,NULL,0,NULL,0.00,0,1,'EQ2F4WZDJVGXKV2UHAQU2NSPI4SEML2CFROVI4CDKRNE23DHMY7A'),(2,'Manh Tan','Phantan@gmail.com','$2b$10$m36uc7d/2x4t5PWV1zCMVu/IvadK9ZT.GV4hib7t8S03YKQ.GdtNK','user',NULL,'0799077168',NULL,NULL,NULL,0,NULL,26960000.00,0,0,NULL),(3,'Phan Mạnh Tân','Phanmanhtan2203@gmail.com','$2b$10$kVKlJG7bzz39XvfHZbz9bujozBe6P0B/aznrqTsFDMPxpMK9FPQAW','admin',NULL,NULL,NULL,NULL,NULL,0,NULL,0.00,0,0,'NFXGOYZYKEWC6NBSKAQTGRBZI5IEQRBVKJ6XW2K2IRZUOLTNIJ6Q');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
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
