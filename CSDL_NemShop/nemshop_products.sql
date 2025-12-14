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
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` double NOT NULL,
  `description` text,
  `image` text,
  `categoryId` int DEFAULT NULL,
  `stock` int NOT NULL,
  `sizes` text,
  `colors` text,
  `discount_price` int DEFAULT NULL,
  `variants` text,
  `images` text,
  `model3d` text,
  PRIMARY KEY (`id`),
  KEY `categoryId` (`categoryId`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'Áo khoác LV',18000000,'không ','http://localhost:5000/uploads/1747745210374-louis-vuitton-printed-monogram-windbreaker--HTB08WVKX619_PM2_Front_view.avif',1,20,'[\"S\", \"M\", \"L\"]','[\"Đen\", \"Nâu\"]',15000000,'[]','[\"http://localhost:5000/uploads/1747745210374-louis-vuitton-printed-monogram-windbreaker--HTB08WVKX619_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1747745680391-louis-vuitton-printed-monogram-windbreaker--HTB08WVKX619_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1747745680398-louis-vuitton-printed-monogram-windbreaker--HTB08WVKX619_PM1_Cropped_worn_view.avif\"]','http://localhost:5000/uploads/3d/1748022781599-AJ_7.fbx'),(2,'Dép LVVVV',9000000,'no','http://localhost:5000/uploads/1748601854063-louis-vuitton-lv-portofino-mule--BTHI2IGC22_PM1_Interior_view.avif',3,8,'27,28,29,30,31','[\"Be\"],Xanh ,Đen',8000000,'[]','[\"http://localhost:5000/uploads/1748601854063-louis-vuitton-lv-portofino-mule--BTHI2IGC22_PM1_Interior_view.avif\",\"http://localhost:5000/uploads/1748601854071-louis-vuitton-lv-portofino-mule--BTHI2IGC22_PM1_Side_view.avif\",\"http://localhost:5000/uploads/1748601854076-louis-vuitton-lv-portofino-mule--BTHI2IGC22_PM2_Front_view.avif\"]',NULL),(3,'Giày thể thao LV',28000000,'Quá thời thượng và đẳng cấp','http://localhost:5000/uploads/1748009764014-lv.jpg',4,8,'39,40,41','Trắng,Xanh',NULL,'[]','[\"http://localhost:5000/uploads/1748009764014-lv.jpg\"]','http://localhost:5000/uploads/3d/1748023842481-__________________________________fbx.fbx'),(4,'Áo khoác ',19000000,'t','http://localhost:5000/uploads/1748599159843-louis-vuitton-monogram-zippered-blouson--HTB47EURC853_PM2_Front_view.avif',1,15,'S,M,L','Be,Trắng',18000000,'[]','[\"http://localhost:5000/uploads/1748599159843-louis-vuitton-monogram-zippered-blouson--HTB47EURC853_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599159859-louis-vuitton-monogram-zippered-blouson--HTB47EURC853_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1748599159867-louis-vuitton-monogram-zippered-blouson--HTB47EURC853_PM1_Cropped_worn_view.avif\"]',NULL),(5,'Quần',25000000,'s','http://localhost:5000/uploads/1748599295764-louis-vuitton-damier-french-terry-shorts--HRY45WRVP161_PM2_Front_view.avif',2,15,'27,28,29,30,31','Be,Đen,Trắng',23000000,'[]','[\"http://localhost:5000/uploads/1748599295764-louis-vuitton-damier-french-terry-shorts--HRY45WRVP161_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599295772-louis-vuitton-damier-french-terry-shorts--HRY45WRVP161_PM1_Ambiance_view.avif\",\"http://localhost:5000/uploads/1748599295781-louis-vuitton-damier-french-terry-shorts--HRY45WRVP161_PM1_Cropped_worn_view.avif\"]',NULL),(6,'Áo thun LVT',45000000,'tt','http://localhost:5000/uploads/1748599510612-louis-vuitton-embroidered-cotton-t-shirt--HTY18WNPG651_PM2_Front_view.avif',1,14,'S,M,L,XL','Xanh đen,Đen,Trắng,Be',NULL,'[]','[\"http://localhost:5000/uploads/1748599510612-louis-vuitton-embroidered-cotton-t-shirt--HTY18WNPG651_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599510620-louis-vuitton-embroidered-cotton-t-shirt--HTY18WNPG651_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1748599510625-louis-vuitton-embroidered-cotton-t-shirt--HTY18WNPG651_PM1_Ambiance_view.avif\"]',NULL),(7,'Vest LV',65000000,'s','http://localhost:5000/uploads/1748599624710-louis-vuitton-embroidered-signature-cardigan--HTN14WVVW900_PM2_Front_view.avif',1,15,'M,L,XL,XXL','Đen,Trắng,Be',NULL,'[]','[\"http://localhost:5000/uploads/1748599624710-louis-vuitton-embroidered-signature-cardigan--HTN14WVVW900_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599624717-louis-vuitton-embroidered-signature-cardigan--HTN14WVVW900_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1748599624722-louis-vuitton-embroidered-signature-cardigan--HTN14WVVW900_PM1_Cropped_worn_view.avif\"]',NULL),(8,'Quần ',57000000,'s','http://localhost:5000/uploads/1748599715707-louis-vuitton-hybrid-jersey-pants--HTY25WQBU900_PM2_Front_view.avif',2,16,'M,L,XL','Be,Trắng,Đen',NULL,'[]','[\"http://localhost:5000/uploads/1748599715707-louis-vuitton-hybrid-jersey-pants--HTY25WQBU900_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599715712-louis-vuitton-hybrid-jersey-pants--HTY25WQBU900_PM1_Cropped_view.avif\"]',NULL),(9,'Quần',49000000,'s','http://localhost:5000/uploads/1748599873235-louis-vuitton-lv-blason-gradient-embroidered-denim-skate-pants--HTD01WTBF900_PM2_Front_view.avif',2,11,'M,L,XL','Đen,Xanh đen,Trắng',NULL,'[]','[\"http://localhost:5000/uploads/1748599873235-louis-vuitton-lv-blason-gradient-embroidered-denim-skate-pants--HTD01WTBF900_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748599873242-louis-vuitton-lv-blason-gradient-embroidered-denim-skate-pants--HTD01WTBF900_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1748599873247-louis-vuitton-lv-blason-gradient-embroidered-denim-skate-pants--HTD01WTBF900_PM1_Cropped_worn_view.avif\"]',NULL),(11,'Sneaker LV',27000000,'s','http://localhost:5000/uploads/1748600052430-louis-vuitton-lv-trainer-sneaker--BM9U5PMI02_PM1_Interior_view.avif',4,14,'28,29,30,31,32,33','Trắng,Đen,Xanh',NULL,'[]','[\"http://localhost:5000/uploads/1748600052430-louis-vuitton-lv-trainer-sneaker--BM9U5PMI02_PM1_Interior_view.avif\",\"http://localhost:5000/uploads/1748600052436-louis-vuitton-lv-trainer-sneaker--BM9U5PMI02_PM1_Side_view.avif\",\"http://localhost:5000/uploads/1748600052441-louis-vuitton-lv-trainer-sneaker--BM9U5PMI02_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748600052449-louis-vuitton-lv-trainer-sneaker--BM9U5PMI02_PM1_Back_view.avif\"]',NULL),(12,'Ps LV',76000000,'s','http://localhost:5000/uploads/1748600181993-louis-vuitton-lv-trainer-sneaker--BS9U3PMIGR_PM1_Interior_view.avif',2,16,'37,38,39,40,41,42,43','Đen,Trắng,Xanh',NULL,'[]','[\"http://localhost:5000/uploads/1748600181993-louis-vuitton-lv-trainer-sneaker--BS9U3PMIGR_PM1_Interior_view.avif\",\"http://localhost:5000/uploads/1748600182003-louis-vuitton-lv-trainer-sneaker--BS9U3PMIGR_PM1_Side_view.avif\",\"http://localhost:5000/uploads/1748600182009-louis-vuitton-lv-trainer-sneaker--BS9U3PMIGR_PM2_Front_view.avif\"]',NULL),(13,'Túi LV',62000000,'s','http://localhost:5000/uploads/1748600264692-louis-vuitton-mini-dauphine--M45959_PM2_Front_view.avif',3,8,'M,L','Cam,Đỏ',NULL,'[]','[\"http://localhost:5000/uploads/1748600264692-louis-vuitton-mini-dauphine--M45959_PM2_Front_view.avif\"]',NULL),(14,'Áo sơ mi LV',75000000,'s','http://localhost:5000/uploads/1748600311746-louis-vuitton-monogram-cotton-overshirt--HPB45W026906_PM2_Front_view.avif',1,11,'M,L,XL','Cam sẵm,Đen',NULL,'[]','[\"http://localhost:5000/uploads/1748600311746-louis-vuitton-monogram-cotton-overshirt--HPB45W026906_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748600311754-louis-vuitton-monogram-cotton-overshirt--HPB45W026906_PM1_Cropped_worn_view.avif\",\"http://localhost:5000/uploads/1748600311764-louis-vuitton-monogram-cotton-overshirt--HPB45W026906_PM1_Worn_view.avif\"]',NULL),(16,'Sơ mi tay ngắn',86999000,'s','http://localhost:5000/uploads/1748600413187-louis-vuitton-printed-monogram-short-sleeved-shirt--HTS04WUYF619_PM2_Front_view.avif',1,22,'M,L,XL','Xanh,Đỏ',NULL,'[]','[\"http://localhost:5000/uploads/1748600413187-louis-vuitton-printed-monogram-short-sleeved-shirt--HTS04WUYF619_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748600413192-louis-vuitton-printed-monogram-short-sleeved-shirt--HTS04WUYF619_PM1_Cropped_worn_view.avif\",\"http://localhost:5000/uploads/1748600413200-louis-vuitton-printed-monogram-short-sleeved-shirt--HTS04WUYF619_PM1_Ambiance_view.avif\"]',NULL),(18,'Áo Jeans LV',42000,'s','http://localhost:5000/uploads/1748600510610-louis-vuitton-workwear-lv-denim-jacket--HTA50WPCP65L_PM2_Front_view.avif',1,1,'M,L,XL','Xanh LV,Đen',NULL,'[]','[\"http://localhost:5000/uploads/1748600510610-louis-vuitton-workwear-lv-denim-jacket--HTA50WPCP65L_PM2_Front_view.avif\",\"http://localhost:5000/uploads/1748600510616-louis-vuitton-workwear-lv-denim-jacket--HTA50WPCP65L_PM1_Cropped_view.avif\",\"http://localhost:5000/uploads/1748600510626-louis-vuitton-workwear-lv-denim-jacket--HTA50WPCP65L_PM1_Cropped_worn_view.avif\"]',NULL),(19,'Dép Vip LV',27000000,'s','http://localhost:5000/uploads/1748600571054-louis-vuitton-waterfront-mule--BOWH1PGOEC_PM1_Interior_view.avif',3,15,'28,29,30,31,32','Đen,Trắng,Be',NULL,'[]','[\"http://localhost:5000/uploads/1748600571054-louis-vuitton-waterfront-mule--BOWH1PGOEC_PM1_Interior_view.avif\",\"http://localhost:5000/uploads/1748600571058-louis-vuitton-waterfront-mule--BOWH1PGOEC_PM1_Side_view.avif\",\"http://localhost:5000/uploads/1748600571062-louis-vuitton-waterfront-mule--BOWH1PGOEC_PM2_Front_view.avif\"]',NULL);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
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
