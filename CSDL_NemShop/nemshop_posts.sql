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
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `authorId` int NOT NULL,
  `createdAt` datetime DEFAULT CURRENT_TIMESTAMP,
  `image` text,
  PRIMARY KEY (`id`),
  KEY `authorId` (`authorId`),
  CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`authorId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES (1,'? CẢM ƠN 10.000 KHÁCH HÀNG ĐÃ TIN CHỌN SHOP! ?','Từ những đơn hàng đầu tiên đến nay, hành trình mang hàng hiệu chính hãng đến tay khách Việt là cả một niềm tự hào với đội ngũ [Tên shop].\n\n? Gần 3 năm hoạt động\n? Gửi hàng toàn quốc & quốc tế\n? Hơn 10.000 phản hồi hài lòng\n? Và rất nhiều khách thân thiết trở thành bạn bè\n\nChúng tôi xin chân thành cảm ơn sự yêu thương và ủng hộ của quý khách trong suốt thời gian qua!\n\n? Đặc biệt: Tuần tri ân – Tặng voucher cho khách cũ và ưu đãi cực hấp dẫn cho khách mới. Đừng bỏ lỡ!',1,'2025-05-20 17:28:25','/uploads/1748606337399-contact-banner.jpg'),(4,'✨ TIN VUI CHO TÍN ĐỒ THỜI TRANG! LOUIS VUITTON SẮP CẬP BẾN TẠI SHOP! ??','Shop rất vui được thông báo: Lô hàng Louis Vuitton chính hãng sắp cập bến trong vài ngày tới! ?\n\n? Những mẫu túi xách, ví da, balo và phụ kiện hot nhất từ LV – thương hiệu thời trang đình đám đến từ Pháp – sẽ chính thức có mặt tại cửa hàng với số lượng giới hạn.\n✔️ Mẫu mã đa dạng\n✔️ Hàng chuẩn auth 100%\n✔️ Giá cực ưu đãi so với thị trường\n\nĐặc biệt, những mẫu \"Best-seller\" như:\n? LV Neverfull\n? Pochette Métis\n? Speedy Bandoulière\n? Ví Zippy Wallet\n… và nhiều thiết kế mới nhất từ bộ sưu tập 2025 cũng sẽ góp mặt! ?\n\n? Bạn đang có nhu cầu \"tậu\" một em Louis Vuitton?\nHãy inbox ngay hôm nay để được giữ chỗ và nhận tư vấn chi tiết về các mẫu sắp về!\n\n⏳ Đừng bỏ lỡ cơ hội sở hữu món đồ hiệu mơ ước với giá tốt nhất và dịch vụ uy tín nhất!',3,'2025-05-30 18:57:12','/uploads/1748606232324-about-banner.jpg'),(5,'“Cách phân biệt Louis Vuitton thật và giả”','? LOUIS VUITTON – ĐẲNG CẤP KHÔNG THỂ GIẢ MẠO\n\nBạn đang có ý định mua một chiếc túi LV \"auth xịn\"?\nVậy thì đừng bỏ qua những mẹo sau để phân biệt hàng thật – giả nhé:\n\n? Logo & họa tiết: Họa tiết Monogram của LV sắc nét, đều màu và đối xứng. Hàng fake thường bị lệch hoặc mờ.\n? Chất liệu da: LV dùng da cao cấp, càng dùng càng mềm và lên màu đẹp.\n? Số seri (Date code): Mỗi sản phẩm chính hãng đều có mã đặc biệt được dập kín đáo trong túi.\n? Đường may: Chỉ may đều, gọn và không bao giờ thừa sợi.\n\n? Tại [Tên shop], chúng tôi chỉ cung cấp hàng chuẩn chính hãng 100%, có bill, fullbox, hỗ trợ check code – bảo đảm uy tín lâu dài!\n\n? Đừng để hàng fake làm mất giá trị của bạn. Hãy inbox để được tư vấn miễn phí nhé!',3,'2025-05-30 18:58:31','/uploads/1748606311580-U_BC_Personalization_Mon_Monogram_Apr25_06_DI3.webp');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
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
