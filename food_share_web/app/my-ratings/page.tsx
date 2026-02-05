'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Star,
    ArrowLeft,
    User,
    Calendar,
    MessageCircle,
    Package,
    TrendingUp,
    Award
} from 'lucide-react';
import { axiosInstance } from '@/services/axiosInstance';

interface Rating {
    id: string;
    score: number;
    review?: string;
    type: string;
    createdAt: string;
    criteria?: Record<string, number>;
    fromUser: {
        id: string;
        email: string;
        profile?: {
            firstName?: string;
            lastName?: string;
            avatar?: string;
        };
    };
    donation?: {
        id: string;
        title: string;
    };
    claim?: {
        id: string;
    };
}

export default function MyRatingsPage() {
    const router = useRouter();
    const [ratings, setRatings] = useState<Rating[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        averageRating: 0,
        totalRatings: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    });

    useEffect(() => {
        fetchMyRatings();
    }, []);

    const fetchMyRatings = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/ratings?received=true&limit=100');
            const ratingsData = response.data.ratings || response.data || [];
            setRatings(ratingsData);

            // Calculate stats
            const total = ratingsData.length;
            const sum = ratingsData.reduce((acc: number, r: Rating) => acc + r.score, 0);
            const avg = total > 0 ? sum / total : 0;

            const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
            ratingsData.forEach((r: Rating) => {
                if (r.score >= 1 && r.score <= 5) {
                    dist[r.score as keyof typeof dist]++;
                }
            });

            setStats({
                averageRating: avg,
                totalRatings: total,
                distribution: dist
            });
        } catch (error) {
            console.error('Failed to fetch ratings:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (score: number) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                className={`h-5 w-5 ${i < score ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
            />
        ));
    };

    const getScoreColor = (score: number) => {
        if (score >= 4.5) return 'text-green-600';
        if (score >= 3.5) return 'text-blue-600';
        if (score >= 2.5) return 'text-yellow-600';
        return 'text-red-600';
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getRatingTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            DONATION_QUALITY: 'Donation Quality',
            PICKUP_SERVICE: 'Pickup Service',
            OVERALL_EXPERIENCE: 'Overall Experience',
            VOLUNTEER_PERFORMANCE: 'Volunteer Performance'
        };
        return labels[type] || type;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="h-8 w-48 bg-muted rounded animate-pulse"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-32 bg-card rounded-lg animate-pulse"></div>
                        ))}
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-48 bg-card rounded-lg animate-pulse"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Profile
                        </button>
                        <h1 className="text-3xl font-bold text-foreground">My Ratings</h1>
                        <p className="text-muted-foreground mt-1">
                            See what others are saying about you
                        </p>
                    </div>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card rounded-lg p-6 shadow-sm border border-border"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-yellow-500/10 rounded-lg">
                                <Star className="h-6 w-6 text-yellow-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Average Rating</p>
                                <p className={`text-2xl font-bold ${getScoreColor(stats.averageRating)}`}>
                                    {stats.averageRating.toFixed(1)}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-card rounded-lg p-6 shadow-sm border border-border"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-500/10 rounded-lg">
                                <Award className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Ratings</p>
                                <p className="text-2xl font-bold text-foreground">{stats.totalRatings}</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-card rounded-lg p-6 shadow-sm border border-border"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-green-500/10 rounded-lg">
                                <TrendingUp className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">5-Star Ratings</p>
                                <p className="text-2xl font-bold text-foreground">
                                    {stats.distribution[5]}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Rating Distribution */}
                <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
                    <h2 className="text-lg font-semibold text-foreground mb-4">Rating Distribution</h2>
                    <div className="space-y-3">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = stats.distribution[star as keyof typeof stats.distribution];
                            const percentage = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;
                            return (
                                <div key={star} className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-foreground w-8">{star}★</span>
                                    <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-yellow-500 h-full transition-all duration-500"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                    <span className="text-sm text-muted-foreground w-12 text-right">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Ratings List */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-foreground">All Ratings ({ratings.length})</h2>

                    {ratings.length === 0 ? (
                        <div className="bg-card rounded-lg p-12 text-center border border-border">
                            <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No ratings received yet</p>
                        </div>
                    ) : (
                        ratings.map((rating, index) => (
                            <motion.div
                                key={rating.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-card rounded-lg p-6 shadow-sm border border-border hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
                                            <User className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-foreground">
                                                {rating.fromUser.profile?.firstName && rating.fromUser.profile?.lastName
                                                    ? `${rating.fromUser.profile.firstName} ${rating.fromUser.profile.lastName}`
                                                    : rating.fromUser.email}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm text-muted-foreground">
                                                    {formatDate(rating.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-1">
                                            {renderStars(rating.score)}
                                        </div>
                                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                                            {getRatingTypeLabel(rating.type)}
                                        </span>
                                    </div>
                                </div>

                                {rating.review && (
                                    <div className="mb-4 p-4 bg-muted/30 rounded-lg border border-border/50">
                                        <div className="flex items-start gap-2">
                                            <MessageCircle className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                                            <p className="text-foreground">{rating.review}</p>
                                        </div>
                                    </div>
                                )}

                                {rating.criteria && Object.keys(rating.criteria).length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-sm font-medium text-foreground mb-2">Criteria Breakdown:</p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {Object.entries(rating.criteria).map(([key, value]) => (
                                                <div key={key} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                                    <span className="text-sm text-muted-foreground capitalize">{key}</span>
                                                    <div className="flex items-center gap-1">
                                                        {Array.from({ length: 5 }, (_, i) => (
                                                            <Star
                                                                key={i}
                                                                className={`h-3 w-3 ${i < value ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                                                    }`}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {rating.donation && (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Package className="h-4 w-4" />
                                        <span>Related to: {rating.donation.title}</span>
                                    </div>
                                )}
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
