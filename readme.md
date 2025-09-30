# 🍎 FoodShare Network

A comprehensive food sharing platform connecting donors, recipients, and volunteers to reduce food waste and help communities.

## 🚀 **New Comprehensive Features**

### 📊 **Enhanced Analytics & Insights**
- **Impact Visualization**: Charts showing donation trends, geographic impact, carbon footprint saved
- **Achievement System**: Badges for milestones (100 donations, 50 claims, etc.)
- **Streak Tracking**: Consecutive days of activity tracking
- **Leaderboard Rankings**: Community recognition system

### 🎯 **Personalization & Preferences**
- **Advanced Profile Customization**: Themes, bio, social media links
- **Smart Notifications**: Custom schedules, location-based alerts
- **Dietary & Health Preferences**: Allergen tracking, dietary restrictions
- **Privacy Controls**: Profile visibility settings

### 🤝 **Social & Community Features**
- **Social Connections**: Follow other users/organizations
- **Reviews & Recommendations**: Detailed rating system with photo reviews
- **Community Engagement**: Event participation, volunteer hours logging
- **Trust Score System**: Community verification and trust metrics

### 📱 **Advanced Functionality**
- **Smart Scheduling**: AI-powered pickup suggestions, route optimization
- **Documentation & Verification**: ID verification, business licenses, food safety certs
- **Advanced Search**: Saved searches, favorites, smart recommendations
- **Data Export**: Export donation history, tax documents

## 🗄️ **Database Schema Updates**

### New Models Added:
- **Achievement**: Track user milestones and accomplishments
- **Badge**: Visual recognition system for achievements
- **Streak**: Track consecutive activity days
- **ImpactStat**: Detailed impact metrics (carbon saved, money saved, people helped)
- **UserFollow**: Social connection system
- **UserPreferences**: Comprehensive user settings
- **DietaryPreference**: Health and dietary information

### Enhanced User Profile:
- **Social Media Links**: Instagram, Facebook, Twitter, LinkedIn
- **Profile Visibility**: Public/private settings
- **Theme Customization**: Personal color schemes
- **Story & Bio**: Personal narrative and background

## 👤 **Test Users**

### User 1: Sarah Johnson (Active Donor)
- **Email**: `sarah.johnson@example.com`
- **Password**: `password123`
- **Role**: Individual Donor
- **Location**: Springfield, IL
- **Stats**: 45 donations, 4.8 rating, 23 people helped
- **Achievements**: 8 achievements including First Donation, Generous Donor, Donation Master, Community Helper, Volunteer Hero, Impact Maker, Verified Member, Carbon Savior
- **Badges**: 5 badges including First Donation, Donation Master, Verified Member, Carbon Savior, Community Leader
- **Streak**: 7-day donation streak (longest: 15 days)
- **Impact**: 25.5kg CO2 saved, $127.50 saved, 15 people helped, 12.5 volunteer hours

### User 2: Community Food Bank (Active Recipient)
- **Email**: `info@communityfoodbank.org`
- **Password**: `password123`
- **Role**: Food Bank Organization
- **Location**: Springfield, IL
- **Stats**: 38 claims, 4.9 rating, 67 people helped
- **Achievements**: 7 achievements including First Claim, Active Recipient, Claim Champion, Community Partner, Volunteer Champion, High Impact, Verified Organization
- **Badges**: 4 badges including Verified Organization, Community Leader, Claim Champion, Trusted Partner
- **Streak**: 5-day claim streak (longest: 12 days)
- **Impact**: 40kg CO2 saved, $200 saved, 32 people helped, 45 volunteer hours

### User 3: Emma Rodriguez (Dedicated Volunteer)
- **Email**: `volunteer@foodshare.app`
- **Password**: `password123`
- **Role**: Volunteer
- **Location**: Springfield, IL
- **Stats**: 0 donations, 0 claims, 4.9 rating, 34 people helped
- **Achievements**: 5 achievements including Volunteer Champion, Bridge Builder, Community Impact, Verified Volunteer, Dedication Award
- **Badges**: 4 badges including Volunteer Hero, Trusted Partner, Streak Keeper, Verified Volunteer
- **Streak**: 10-day volunteer streak (longest: 20 days)
- **Impact**: 15kg CO2 saved, $75 saved, 12 people helped, 67.5 volunteer hours

### User 4: Admin User (System Administrator)
- **Email**: `admin@foodshare.app`
- **Password**: `password123`
- **Role**: System Administrator
- **Location**: Springfield, IL
- **Stats**: Administrative access only
- **Purpose**: Platform management and oversight

## 🛠️ **Setup Instructions**

### ⚡ Quick Start (Recommended)

The easiest way to get started is using our automated setup scripts:

```bash
# First time setup - Install dependencies and start all services
./setup-and-run.sh

# Or if you just want to install dependencies
./setup.sh

# Start all services (after initial setup)
./run.sh

# Stop all services
./stop.sh
```

📖 **See [QUICK_START.md](./QUICK_START.md) for detailed documentation and options.**

### 🔧 Manual Setup (Alternative)

#### Backend Setup (Docker)
```bash
cd server
make dev              # Start with Docker
make migrate          # Run database migrations
make seed             # Seed database with test data
make backend-logs     # View logs
```

#### Web App Setup
```bash
cd food_share_web
npm install
npm run dev           # Starts on http://localhost:3001
```

#### Mobile App Setup
```bash
cd food_share
npm install
npm start             # Start Metro bundler
npm run android       # Run on Android
npm run ios           # Run on iOS (macOS only)
```

## 📱 **Mobile App Features**

### Enhanced Profile Screen
- **Comprehensive Analytics**: Total donations, claims, impact metrics
- **Achievement Showcase**: Badges and milestones display
- **Social Connections**: Followers/following management
- **Streak Tracking**: Visual streak indicators
- **Impact Visualization**: Charts and progress bars

### New Screens
- **Achievements Screen**: View all unlocked achievements
- **Badges Screen**: Display earned badges with descriptions
- **Social Screen**: Manage followers and following
- **Preferences Screen**: Comprehensive settings management
- **Impact Stats Screen**: Detailed impact analytics
- **Dietary Preferences Screen**: Health and dietary settings

### Enhanced Navigation
- **My Donations**: Filtered donation history with stats
- **My Claims**: Detailed claim tracking with analytics
- **Analytics**: Comprehensive impact and performance metrics
- **Settings**: Advanced preferences and customization

## 🔧 **API Endpoints**

### New User Endpoints
```
GET /users/achievements - Get user achievements
GET /users/badges - Get user badges
GET /users/streaks - Get user streaks
POST /users/follow/:userId - Follow a user
DELETE /users/follow/:userId - Unfollow a user
GET /users/followers - Get user followers
GET /users/following - Get user following
GET /users/preferences - Get user preferences
PUT /users/preferences - Update user preferences
GET /users/dietary-preferences - Get dietary preferences
PUT /users/dietary-preferences - Update dietary preferences
GET /users/impact-stats - Get impact statistics
POST /users/impact-stats - Add impact stat
```

## 🎨 **Theme & Styling**

The app follows a consistent green theme with:
- **Primary Color**: #10b981 (Emerald Green)
- **Secondary Colors**: Various shades for different features
- **Material Design**: Cards, shadows, and modern UI elements
- **Responsive Layout**: Adaptive design for different screen sizes

## 📊 **Analytics & Metrics**

### Impact Tracking
- **Carbon Saved**: Environmental impact measurement
- **Money Saved**: Economic impact for recipients
- **People Helped**: Direct community impact
- **Volunteer Hours**: Community service tracking

### User Engagement
- **Streak Tracking**: Daily activity monitoring
- **Achievement System**: Gamification for engagement
- **Social Features**: Community building tools
- **Rating System**: Quality assurance and trust

## 🔒 **Security & Privacy**

- **JWT Authentication**: Secure token-based auth
- **Google OAuth**: Social login integration
- **Privacy Controls**: User-controlled data visibility
- **Data Encryption**: Secure data transmission
- **Verification System**: User and organization verification

## 🚀 **Performance Features**

- **Infinite Scroll**: Efficient data loading
- **Pull-to-Refresh**: Real-time data updates
- **Offline Support**: Basic offline functionality
- **Image Optimization**: Compressed avatar uploads
- **Caching**: Smart data caching strategies

## 📈 **Future Enhancements**

- **AI Recommendations**: Smart donation matching
- **Real-time Notifications**: Push notifications for urgent needs
- **Video Reviews**: Enhanced review system
- **AR Food Scanning**: Quick food item identification
- **Blockchain Integration**: Transparent donation tracking
- **Multi-language Support**: International accessibility

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 **License**

This project is licensed under the MIT License.

---

**Built with ❤️ for reducing food waste and helping communities**
