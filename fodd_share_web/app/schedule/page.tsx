"use client"

import { useState, useEffect } from "react"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Package, 
  Plus,
  Filter,
  Loader2,
  ChevronRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Navigation } from "@/components/layout/navigation"
// import { useSelector } from "react-redux"
// import { RootState } from "@/redux/store"
import type { Schedule, ScheduleStats } from "@/types"

// Modular Components
const ScheduleCard = ({ schedule }: { schedule: Schedule }) => {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming": return "text-info"
      case "in-progress": return "text-warning"
      case "completed": return "text-success"
      case "cancelled": return "text-error"
      default: return "text-text-secondary"
    }
  }

  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <Package className="h-4 w-4 text-primary" />
              <h3 className="font-medium text-text-primary">{schedule.title}</h3>
            </div>
            
            <div className="space-y-1 text-sm">
              <div className="flex items-center space-x-2 text-text-secondary">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(schedule.dateTime)}</span>
              </div>
              <div className="flex items-center space-x-2 text-text-secondary">
                <Clock className="h-3 w-3" />
                <span>{formatTime(schedule.dateTime)}</span>
              </div>
              <div className="flex items-center space-x-2 text-text-secondary">
                <MapPin className="h-3 w-3" />
                <span>{schedule.location.address}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2">
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(schedule.status)}`}>
              {schedule.status}
            </span>
            <ChevronRight className="h-4 w-4 text-text-secondary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const ScheduleFilter = ({ 
  selectedFilter, 
  onFilterChange 
}: { 
  selectedFilter: string
  onFilterChange: (filter: string) => void 
}) => {
  const filters = [
    { id: "all", label: "All" },
    { id: "upcoming", label: "Upcoming" },
    { id: "in-progress", label: "In Progress" },
    { id: "completed", label: "Completed" },
  ]

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            selectedFilter === filter.id
              ? "bg-primary text-on-primary"
              : "bg-surface text-text-secondary hover:text-text-primary"
          }`}
        >
          <Filter className="h-4 w-4" />
          <span>{filter.label}</span>
        </button>
      ))}
    </div>
  )
}

const ScheduleStats = ({ stats }: { stats: ScheduleStats }) => {
  const statItems = [
    {
      title: "Upcoming",
      value: stats.upcoming || 0,
      icon: Clock,
      color: "text-info",
    },
    {
      title: "In Progress",
      value: 0, // inProgress not available in ScheduleStats
      icon: Clock,
      color: "text-warning",
    },
    {
      title: "Completed",
      value: stats.completed || 0,
      icon: Calendar,
      color: "text-success",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {statItems.map((stat, index) => (
        <Card key={index} className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-secondary">{stat.title}</p>
                <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
              </div>
              <div className={`p-2 rounded-lg bg-surface ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default function SchedulePage() {
  // const { user } = useSelector((state: RootState) => state.auth)
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [stats, setStats] = useState<ScheduleStats>({
    total: 0,
    upcoming: 0,
    completed: 0,
    cancelled: 0,
    thisWeek: 0,
    thisMonth: 0,
  })

  // Mock data - replace with real API call
  useEffect(() => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      const mockSchedules: Schedule[] = [
        {
          id: "1",
          title: "Pickup from Downtown Market",
          dateTime: "2024-01-15T10:00:00Z",
          location: {
            address: "Downtown Market, 123 Main St"
          },
          status: "scheduled",
          type: "pickup",
          createdAt: "2024-01-10T10:00:00Z",
          updatedAt: "2024-01-10T10:00:00Z"
        },
        {
          id: "2",
          title: "Delivery to Community Center",
          dateTime: "2024-01-15T14:00:00Z",
          location: {
            address: "Community Center, 456 Oak Ave"
          },
          status: "in-progress",
          type: "delivery",
          createdAt: "2024-01-10T10:00:00Z",
          updatedAt: "2024-01-10T10:00:00Z"
        },
        {
          id: "3",
          title: "Food Bank Drop-off",
          dateTime: "2024-01-14T16:00:00Z",
          location: {
            address: "Local Food Bank, 789 Pine Rd"
          },
          status: "completed",
          type: "donation",
          createdAt: "2024-01-10T10:00:00Z",
          updatedAt: "2024-01-10T10:00:00Z"
        },
      ]
      setSchedules(mockSchedules)
      
      // Calculate stats
      setStats({
        total: mockSchedules.length,
        upcoming: mockSchedules.filter(s => s.status === "scheduled").length,
        completed: mockSchedules.filter(s => s.status === "completed").length,
        cancelled: mockSchedules.filter(s => s.status === "cancelled").length,
        thisWeek: mockSchedules.filter(s => {
          const date = new Date(s.dateTime);
          const now = new Date();
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return date >= weekAgo && date <= now;
        }).length,
        thisMonth: mockSchedules.filter(s => {
          const date = new Date(s.dateTime);
          const now = new Date();
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return date >= monthAgo && date <= now;
        }).length,
      })
      setLoading(false)
    }, 1000)
  }, [])

  const filteredSchedules = schedules.filter(schedule => {
    if (selectedFilter === "all") return true
    return schedule.status === selectedFilter
  })

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Schedule</h1>
            <p className="text-text-secondary">Manage your food sharing schedule</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>

        {/* Stats */}
        <ScheduleStats stats={stats} />

        {/* Filters */}
        <div className="mb-6">
          <ScheduleFilter 
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Schedule List */}
        {!loading && (
          <div className="space-y-4">
            {filteredSchedules.map((schedule) => (
              <ScheduleCard key={schedule.id} schedule={schedule} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredSchedules.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Calendar className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No schedules found</h3>
              <p className="text-text-secondary mb-4">
                {selectedFilter !== "all" 
                  ? `No ${selectedFilter} schedules available.`
                  : "You don't have any scheduled activities yet."
                }
              </p>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Schedule
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 