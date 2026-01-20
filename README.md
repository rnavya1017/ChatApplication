# NammaChat - Real-time Chat Application

A modern, real-time chat application built with **Spring Boot WebSockets** and **HTML/CSS/JavaScript** frontend.

![Chat Application](https://img.shields.io/badge/Spring%20Boot-3.2.1-green?style=for-the-badge&logo=springboot)
![WebSocket](https://img.shields.io/badge/WebSocket-STOMP-blue?style=for-the-badge)
![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=java)

## ✨ Features

- **Real-time Messaging** - Instant message delivery using WebSockets
- **Multiple Chat Rooms** - Join different themed rooms (General, Tech, Gaming, Music, Movies, Random)
- **User Authentication** - Simple name-based login system
- **Online Users List** - See who's currently in the room
- **Beautiful Modern UI** - Glassmorphism design with animated backgrounds
- **Emoji Support** - Express yourself with emojis
- **Responsive Design** - Works on desktop and mobile devices
- **Join/Leave Notifications** - Know when users enter or leave

## 🛠️ Technology Stack

### Backend
- **Spring Boot 3.2.1** - Application framework
- **Spring WebSocket** - Real-time bidirectional communication
- **STOMP Protocol** - Simple Text Oriented Messaging Protocol
- **SockJS** - WebSocket fallback for older browsers
- **Maven** - Dependency management

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with glassmorphism effects
- **JavaScript (ES6+)** - Client-side logic
- **SockJS Client** - WebSocket client library
- **STOMP.js** - STOMP protocol client

## 🚀 Getting Started

### Prerequisites
- Java 17 or higher
- Maven 3.6 or higher

### Running the Application

1. **Clone or navigate to the project directory**
   ```bash
   cd Chat-Application
   ```

2. **Build and run with Maven**
   ```bash
   mvn spring-boot:run
   ```

3. **Open your browser**
   ```
   http://localhost:8080
   ```

### Alternative: Build JAR and Run
```bash
mvn clean package
java -jar target/chat-application-1.0.0.jar
```

## 📁 Project Structure

```
Chat-Application/
├── pom.xml                                 # Maven configuration
├── src/
│   └── main/
│       ├── java/com/chatapp/
│       │   ├── ChatApplication.java        # Main application class
│       │   ├── config/
│       │   │   └── WebSocketConfig.java    # WebSocket configuration
│       │   ├── controller/
│       │   │   ├── ChatController.java     # WebSocket message handler
│       │   │   └── RoomController.java     # REST API for rooms
│       │   ├── model/
│       │   │   ├── ChatMessage.java        # Message model
│       │   │   └── ChatRoom.java           # Room model
│       │   ├── service/
│       │   │   └── ChatRoomService.java    # Room management service
│       │   └── listener/
│       │       └── WebSocketEventListener.java  # Connection events
│       └── resources/
│           ├── application.properties       # App configuration
│           └── static/
│               ├── index.html               # Main HTML file
│               ├── css/
│               │   ├── style.css            # Base styles
│               │   └── chat.css             # Chat-specific styles
│               └── js/
│                   └── app.js               # Client JavaScript
```

## 🎨 Default Chat Rooms

| Room | Description |
|------|-------------|
| 🌐 General | General discussion for everyone |
| 💻 Technology | Discuss the latest in tech |
| 🎮 Gaming | Talk about your favorite games |
| 🎵 Music | Share and discuss music |
| 🎬 Movies & TV | Movie and TV show discussions |
| 🎲 Random | Random topics and fun conversations |

## 🔧 API Endpoints

### REST API
- `GET /api/rooms` - Get all available rooms
- `GET /api/rooms/{roomId}` - Get specific room details
- `POST /api/rooms` - Create a new room
- `GET /api/rooms/{roomId}/users` - Get users in a room

### WebSocket Endpoints
- `/ws` - WebSocket connection endpoint
- `/app/chat/{roomId}/sendMessage` - Send a message
- `/app/chat/{roomId}/addUser` - Join a room
- `/app/chat/{roomId}/leaveUser` - Leave a room
- `/topic/room/{roomId}` - Subscribe to room messages
- `/topic/room/{roomId}/users` - Subscribe to user updates

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Spring Boot Team for the excellent framework
- SockJS and STOMP.js for WebSocket client libraries
- Google Fonts for Inter font family

---

**Built with ❤️ for the Internship Task-2**
