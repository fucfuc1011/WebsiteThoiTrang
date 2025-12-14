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
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `link` text,
  `isRead` tinyint(1) DEFAULT '0',
  `createdAt` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,NULL,'Mã giảm giá mới: SINHVIEN','Mã giảm giá SINHVIEN vừa được tạo! Nhấn để nhận ngay.','/ma-giam-gia',1,'2025-05-20 19:03:20'),(2,NULL,'Bài viết mới: w','Bài viết mới: w vừa được đăng! Nhấn để xem ngay.','/bai-viet/2',1,'2025-05-20 19:17:19'),(3,NULL,'Sản phẩm mới: Quần jeans LV','Sản phẩm mới: Quần jeans LV vừa được thêm! Nhấn để xem ngay.','/san-pham/1',1,'2025-05-20 19:46:50'),(4,NULL,'Sản phẩm mới: Quần jeans LV','Sản phẩm mới: Quần jeans LV vừa được thêm! Nhấn để xem ngay.','/san-pham/2',1,'2025-05-20 20:02:19'),(5,1,'Đơn hàng mới: #1','Đơn hàng mới #1 vừa được đặt! Nhấn để xem ngay.','/don-hang/1',1,'2025-05-20 16:51:48'),(6,3,'Đơn hàng mới: #1','Đơn hàng mới #1 vừa được đặt! Nhấn để xem ngay.','/don-hang/1',1,'2025-05-20 16:51:48'),(7,1,'Bình luận mới trong blog','Có bình luận mới trong bài viết \"Chào mừng đến với Blog Thời Trang XYZ\". Nhấn để xem ngay.','/bai-viet/1',1,'2025-05-21 00:35:58'),(8,3,'Bình luận mới trong blog','Có bình luận mới trong bài viết \"Chào mừng đến với Blog Thời Trang XYZ\". Nhấn để xem ngay.','/bai-viet/1',1,'2025-05-21 00:35:58'),(9,NULL,'Sản phẩm mới: Giày thể thao LV','Sản phẩm mới: Giày thể thao LV vừa được thêm! Nhấn để xem ngay.','/san-pham/3',1,'2025-05-23 21:16:04'),(10,1,'Đơn hàng mới: #2','Đơn hàng mới #2 vừa được đặt! Nhấn để xem ngay.','/don-hang/2',1,'2025-05-27 08:23:49'),(11,3,'Đơn hàng mới: #2','Đơn hàng mới #2 vừa được đặt! Nhấn để xem ngay.','/don-hang/2',1,'2025-05-27 08:23:49'),(12,1,'Đơn hàng mới: #3','Đơn hàng mới #3 vừa được đặt! Nhấn để xem ngay.','/don-hang/3',1,'2025-05-27 09:06:27'),(13,3,'Đơn hàng mới: #3','Đơn hàng mới #3 vừa được đặt! Nhấn để xem ngay.','/don-hang/3',1,'2025-05-27 09:06:27'),(14,1,'Đơn hàng mới: #4','Đơn hàng mới #4 vừa được đặt! Nhấn để xem ngay.','/don-hang/4',1,'2025-05-27 09:06:49'),(15,3,'Đơn hàng mới: #4','Đơn hàng mới #4 vừa được đặt! Nhấn để xem ngay.','/don-hang/4',1,'2025-05-27 09:06:49'),(16,2,'Phản hồi mới cho bình luận của bạn','Có phản hồi mới trong bài viết \"Chào mừng đến với Blog Thời Trang XYZ\". Nhấn để xem ngay.','/bai-viet/1',1,'2025-05-29 20:06:37'),(17,1,'Đơn hàng mới: #5','Đơn hàng mới #5 vừa được đặt! Nhấn để xem ngay.','/don-hang/5',1,'2025-05-29 13:26:51'),(18,3,'Đơn hàng mới: #5','Đơn hàng mới #5 vừa được đặt! Nhấn để xem ngay.','/don-hang/5',1,'2025-05-29 13:26:51'),(19,NULL,'Bài viết mới: T','Bài viết mới: T vừa được đăng! Nhấn để xem ngay.','/bai-viet/3',1,'2025-05-29 22:37:02'),(20,1,'Đơn hàng mới: #6','Đơn hàng mới #6 vừa được đặt! Nhấn để xem ngay.','/don-hang/6',1,'2025-05-29 16:30:38'),(21,3,'Đơn hàng mới: #6','Đơn hàng mới #6 vừa được đặt! Nhấn để xem ngay.','/don-hang/6',1,'2025-05-29 16:30:38'),(22,1,'Đơn hàng mới: #7','Đơn hàng mới #7 vừa được đặt! Nhấn để xem ngay.','/don-hang/7',1,'2025-05-29 16:31:51'),(23,3,'Đơn hàng mới: #7','Đơn hàng mới #7 vừa được đặt! Nhấn để xem ngay.','/don-hang/7',1,'2025-05-29 16:31:51'),(24,1,'Đơn hàng mới: #8','Đơn hàng mới #8 vừa được đặt! Nhấn để xem ngay.','/don-hang/8',1,'2025-05-29 16:33:44'),(25,3,'Đơn hàng mới: #8','Đơn hàng mới #8 vừa được đặt! Nhấn để xem ngay.','/don-hang/8',1,'2025-05-29 16:33:44'),(26,1,'Đơn hàng mới: #9','Đơn hàng mới #9 vừa được đặt! Nhấn để xem ngay.','/don-hang/9',1,'2025-05-29 16:37:47'),(27,3,'Đơn hàng mới: #9','Đơn hàng mới #9 vừa được đặt! Nhấn để xem ngay.','/don-hang/9',1,'2025-05-29 16:37:47'),(28,1,'Đơn hàng mới: #10','Đơn hàng mới #10 vừa được đặt! Nhấn để xem ngay.','/don-hang/10',1,'2025-05-29 17:27:57'),(29,3,'Đơn hàng mới: #10','Đơn hàng mới #10 vừa được đặt! Nhấn để xem ngay.','/don-hang/10',1,'2025-05-29 17:27:57'),(30,1,'Đơn hàng mới: #11','Đơn hàng mới #11 vừa được đặt! Nhấn để xem ngay.','/don-hang/11',1,'2025-05-29 17:33:22'),(31,3,'Đơn hàng mới: #11','Đơn hàng mới #11 vừa được đặt! Nhấn để xem ngay.','/don-hang/11',1,'2025-05-29 17:33:22'),(32,NULL,'Sản phẩm mới: Áo khoác ','Sản phẩm mới: Áo khoác  vừa được thêm! Nhấn để xem ngay.','/san-pham/4',1,'2025-05-30 16:59:19'),(33,NULL,'Sản phẩm mới: Quần','Sản phẩm mới: Quần vừa được thêm! Nhấn để xem ngay.','/san-pham/5',1,'2025-05-30 17:01:35'),(34,NULL,'Sản phẩm mới: Áo thun LVT','Sản phẩm mới: Áo thun LVT vừa được thêm! Nhấn để xem ngay.','/san-pham/6',1,'2025-05-30 17:05:10'),(35,NULL,'Sản phẩm mới: Vest LV','Sản phẩm mới: Vest LV vừa được thêm! Nhấn để xem ngay.','/san-pham/7',1,'2025-05-30 17:07:04'),(36,NULL,'Sản phẩm mới: Quần ','Sản phẩm mới: Quần  vừa được thêm! Nhấn để xem ngay.','/san-pham/8',1,'2025-05-30 17:08:35'),(37,NULL,'Sản phẩm mới: Quần','Sản phẩm mới: Quần vừa được thêm! Nhấn để xem ngay.','/san-pham/9',1,'2025-05-30 17:11:13'),(38,NULL,'Sản phẩm mới: Dép LV','Sản phẩm mới: Dép LV vừa được thêm! Nhấn để xem ngay.','/san-pham/10',1,'2025-05-30 17:12:19'),(39,NULL,'Sản phẩm mới: Sneaker LV','Sản phẩm mới: Sneaker LV vừa được thêm! Nhấn để xem ngay.','/san-pham/11',1,'2025-05-30 17:14:12'),(40,NULL,'Sản phẩm mới: Ps LV','Sản phẩm mới: Ps LV vừa được thêm! Nhấn để xem ngay.','/san-pham/12',1,'2025-05-30 17:16:22'),(41,NULL,'Sản phẩm mới: Túi LV','Sản phẩm mới: Túi LV vừa được thêm! Nhấn để xem ngay.','/san-pham/13',1,'2025-05-30 17:17:44'),(42,NULL,'Sản phẩm mới: Áo sơ mi LV','Sản phẩm mới: Áo sơ mi LV vừa được thêm! Nhấn để xem ngay.','/san-pham/14',1,'2025-05-30 17:18:31'),(43,NULL,'Sản phẩm mới: Áo sơ mi LV NUC','Sản phẩm mới: Áo sơ mi LV NUC vừa được thêm! Nhấn để xem ngay.','/san-pham/15',1,'2025-05-30 17:19:27'),(44,NULL,'Sản phẩm mới: Sơ mi tay ngắn','Sản phẩm mới: Sơ mi tay ngắn vừa được thêm! Nhấn để xem ngay.','/san-pham/16',1,'2025-05-30 17:20:13'),(45,NULL,'Sản phẩm mới: Áo khoác LV','Sản phẩm mới: Áo khoác LV vừa được thêm! Nhấn để xem ngay.','/san-pham/17',1,'2025-05-30 17:20:55'),(46,NULL,'Sản phẩm mới: Áo Jeans LV','Sản phẩm mới: Áo Jeans LV vừa được thêm! Nhấn để xem ngay.','/san-pham/18',1,'2025-05-30 17:21:50'),(47,NULL,'Sản phẩm mới: Dép Vip LV','Sản phẩm mới: Dép Vip LV vừa được thêm! Nhấn để xem ngay.','/san-pham/19',1,'2025-05-30 17:22:51'),(48,NULL,'Sản phẩm mới: Nước HOA','Sản phẩm mới: Nước HOA vừa được thêm! (Có mô hình 3D) Nhấn để xem ngay.','/san-pham/20',1,'2025-05-30 17:51:34'),(49,NULL,'Sản phẩm mới: Nước HOA','Sản phẩm mới: Nước HOA vừa được thêm! (Có mô hình 3D) Nhấn để xem ngay.','/san-pham/21',1,'2025-05-30 17:53:15'),(50,NULL,'Bài viết mới: ✨ TIN VUI CHO TÍN ĐỒ THỜI TRANG! LOUIS VUITTON SẮP CẬP BẾN TẠI SHOP! ??','Bài viết mới: ✨ TIN VUI CHO TÍN ĐỒ THỜI TRANG! LOUIS VUITTON SẮP CẬP BẾN TẠI SHOP! ?? vừa được đăng! Nhấn để xem ngay.','/bai-viet/4',1,'2025-05-30 18:57:12'),(51,NULL,'Bài viết mới: “Cách phân biệt Louis Vuitton thật và giả”','Bài viết mới: “Cách phân biệt Louis Vuitton thật và giả” vừa được đăng! Nhấn để xem ngay.','/bai-viet/5',1,'2025-05-30 18:58:31'),(52,NULL,'Bài viết mới: sdadadada','Bài viết mới: sdadadada vừa được đăng! Nhấn để xem ngay.','/bai-viet/6',1,'2025-05-30 22:00:16'),(53,1,'Đơn hàng mới: #12','Đơn hàng mới #12 vừa được đặt! Nhấn để xem ngay.','/don-hang/12',0,'2025-05-31 14:07:59'),(54,3,'Đơn hàng mới: #12','Đơn hàng mới #12 vừa được đặt! Nhấn để xem ngay.','/don-hang/12',1,'2025-05-31 14:07:59'),(55,1,'Đơn hàng mới: #13','Đơn hàng mới #13 vừa được đặt! Nhấn để xem ngay.','/don-hang/13',0,'2025-05-31 14:12:52'),(56,3,'Đơn hàng mới: #13','Đơn hàng mới #13 vừa được đặt! Nhấn để xem ngay.','/don-hang/13',1,'2025-05-31 14:12:52'),(57,1,'Đơn hàng mới: #14','Đơn hàng mới #14 vừa được đặt! Nhấn để xem ngay.','/don-hang/14',0,'2025-05-31 14:16:24'),(58,3,'Đơn hàng mới: #14','Đơn hàng mới #14 vừa được đặt! Nhấn để xem ngay.','/don-hang/14',1,'2025-05-31 14:16:24'),(59,1,'Đơn hàng mới: #15','Đơn hàng mới #15 vừa được đặt! Nhấn để xem ngay.','/don-hang/15',0,'2025-05-31 14:20:48'),(60,3,'Đơn hàng mới: #15','Đơn hàng mới #15 vừa được đặt! Nhấn để xem ngay.','/don-hang/15',1,'2025-05-31 14:20:48'),(61,1,'Đơn hàng mới: #16','Đơn hàng mới #16 vừa được đặt! Nhấn để xem ngay.','/don-hang/16',0,'2025-05-31 14:22:14'),(62,3,'Đơn hàng mới: #16','Đơn hàng mới #16 vừa được đặt! Nhấn để xem ngay.','/don-hang/16',1,'2025-05-31 14:22:14'),(63,1,'Đơn hàng mới: #17','Đơn hàng mới #17 vừa được đặt! Nhấn để xem ngay.','/don-hang/17',0,'2025-05-31 14:25:17'),(64,3,'Đơn hàng mới: #17','Đơn hàng mới #17 vừa được đặt! Nhấn để xem ngay.','/don-hang/17',1,'2025-05-31 14:25:17'),(65,1,'Đơn hàng mới: #18','Đơn hàng mới #18 vừa được đặt! Nhấn để xem ngay.','/don-hang/18',0,'2025-05-31 14:26:44'),(66,3,'Đơn hàng mới: #18','Đơn hàng mới #18 vừa được đặt! Nhấn để xem ngay.','/don-hang/18',1,'2025-05-31 14:26:44'),(67,1,'Đơn hàng mới: #19','Đơn hàng mới #19 vừa được đặt! Nhấn để xem ngay.','/don-hang/19',0,'2025-06-03 14:43:19'),(68,3,'Đơn hàng mới: #19','Đơn hàng mới #19 vừa được đặt! Nhấn để xem ngay.','/don-hang/19',0,'2025-06-03 14:43:19'),(69,1,'Đơn hàng mới: #20','Đơn hàng mới #20 vừa được đặt! Nhấn để xem ngay.','/don-hang/20',0,'2025-06-03 14:43:53'),(70,3,'Đơn hàng mới: #20','Đơn hàng mới #20 vừa được đặt! Nhấn để xem ngay.','/don-hang/20',0,'2025-06-03 14:43:53');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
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
