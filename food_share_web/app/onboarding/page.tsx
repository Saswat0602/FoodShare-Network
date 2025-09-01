'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check,
  Heart,
  Users,
  Truck,
  Gift,
  Star,
  Shield,
  Globe,
  MapPin
} from 'lucide-react';
import ActionButton from '../../components/common/ActionButton';
import Card from '../../components/common/Card';
import { cn } from '../../lib/utils';

const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to FoodShare Network',
    subtitle: 'Connecting communities through food sharing',
    description: 'Join thousands of people fighting food waste while helping those in need. Together, we can make a difference one meal at a time.',
    illustration: (
      <div className="flex items-center justify-center">
        <div className="relative">
          <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
            <Heart className="h-16 w-16 text-white" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
            <Star className="h-4 w-4 text-white" />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'features',
    title: 'How FoodShare Works',
    subtitle: 'Simple steps to make an impact',
    description: 'Discover the features that make food sharing easy, safe, and rewarding for everyone involved.',
    features: [
      {
        icon: Gift,
        title: 'Share Food',
        description: 'Post photos and details of surplus food you want to share',
        color: 'text-green-600 bg-green-100',
      },
      {
        icon: MapPin,
        title: 'Find Nearby',
        description: 'Discover available food donations in your local area',
        color: 'text-blue-600 bg-blue-100',
      },
      {
        icon: Truck,
        title: 'Easy Pickup',
        description: 'Coordinate pickup times and locations that work for everyone',
        color: 'text-orange-600 bg-orange-100',
      },
      {
        icon: Shield,
        title: 'Safe & Verified',
        description: 'All users are verified and food safety guidelines are enforced',
        color: 'text-purple-600 bg-purple-100',
      },
      {
        icon: Users,
        title: 'Build Community',
        description: 'Connect with neighbors and build stronger local communities',
        color: 'text-pink-600 bg-pink-100',
      },
      {
        icon: Globe,
        title: 'Track Impact',
        description: 'See how much food waste you\'ve prevented and lives you\'ve touched',
        color: 'text-teal-600 bg-teal-100',
      },
    ],
  },
  {
    id: 'role',
    title: 'Choose Your Role',
    subtitle: 'How would you like to participate?',
    description: 'Select your primary role to customize your experience. You can always change this later.',
    roles: [
      {
        id: 'donor',
        title: 'Food Donor',
        description: 'I have surplus food to share with my community',
        icon: Gift,
        benefits: ['Share excess food', 'Reduce waste', 'Help neighbors', 'Track impact'],
        color: 'border-green-500 bg-green-50',
      },
      {
        id: 'recipient',
        title: 'Food Recipient',
        description: 'I would like to receive donated food from others',
        icon: Heart,
        benefits: ['Find free food', 'Support local', 'Save money', 'Build connections'],
        color: 'border-blue-500 bg-blue-50',
      },
      {
        id: 'volunteer',
        title: 'Volunteer',
        description: 'I want to help with deliveries and community coordination',
        icon: Truck,
        benefits: ['Help delivery', 'Coordinate pickups', 'Support community', 'Make friends'],
        color: 'border-orange-500 bg-orange-50',
      },
      {
        id: 'organization',
        title: 'Organization',
        description: 'I represent a business, charity, or community organization',
        icon: Users,
        benefits: ['Bulk donations', 'Corporate giving', 'Community programs', 'Analytics'],
        color: 'border-purple-500 bg-purple-50',
      },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      if (selectedRole) {
        localStorage.setItem('userRole', selectedRole);
        localStorage.setItem('onboardingCompleted', 'true');
      }
      router.push('/dashboard');
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('onboardingCompleted', 'true');
    router.push('/dashboard');
  };

  const currentStepData = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const canProceed = currentStep !== 2 || selectedRole !== null;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  // Animation variants for slides - keeping for future use
  // const slideVariants = {
  //   enter: (direction: number) => ({
  //     x: direction > 0 ? 1000 : -1000,
  //     opacity: 0
  //   }),
  //   center: {
  //     zIndex: 1,
  //     x: 0,
  //     opacity: 1
  //   },
  //   exit: (direction: number) => ({
  //     zIndex: 0,
  //     x: direction < 0 ? 1000 : -1000,
  //     opacity: 0
  //   })
  // };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {ONBOARDING_STEPS.length}
            </span>
            <ActionButton variant="ghost" size="sm" onClick={handleSkip}>
              Skip
            </ActionButton>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait" custom={currentStep}>
          <motion.div
            key={currentStep}
            custom={currentStep}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <Card className="p-8 text-center">
              {/* Welcome Step */}
              {currentStepData.id === 'welcome' && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-6"
                >
                  {currentStepData.illustration}
                  <div className="space-y-4">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                      {currentStepData.title}
                    </h1>
                    <p className="text-xl text-muted-foreground">
                      {currentStepData.subtitle}
                    </p>
                    <p className="text-lg max-w-2xl mx-auto text-gray-600">
                      {currentStepData.description}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Features Step */}
              {currentStepData.id === 'features' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-3xl font-bold">{currentStepData.title}</h1>
                    <p className="text-xl text-muted-foreground">
                      {currentStepData.subtitle}
                    </p>
                    <p className="text-gray-600">{currentStepData.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {currentStepData.features?.map((feature, index) => {
                      const Icon = feature.icon;
                      return (
                        <motion.div
                          key={feature.title}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 + 0.3 }}
                        >
                          <Card className="p-6 h-full hover:shadow-lg transition-shadow">
                            <div className="space-y-4">
                              <div className={cn(
                                'w-12 h-12 rounded-full flex items-center justify-center mx-auto',
                                feature.color
                              )}>
                                <Icon className="h-6 w-6" />
                              </div>
                              <h3 className="font-semibold">{feature.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {feature.description}
                              </p>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Role Selection Step */}
              {currentStepData.id === 'role' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-3xl font-bold">{currentStepData.title}</h1>
                    <p className="text-xl text-muted-foreground">
                      {currentStepData.subtitle}
                    </p>
                    <p className="text-gray-600">{currentStepData.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {currentStepData.roles?.map((role, index) => {
                      const Icon = role.icon;
                      const isSelected = selectedRole === role.id;
                      
                      return (
                        <motion.div
                          key={role.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 + 0.2 }}
                        >
                          <Card
                            className={cn(
                              'p-6 cursor-pointer transition-all duration-200 border-2',
                              isSelected 
                                ? role.color + ' shadow-lg scale-105'
                                : 'border-border hover:shadow-md hover:scale-102'
                            )}
                            onClick={() => setSelectedRole(role.id)}
                          >
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  'w-12 h-12 rounded-full flex items-center justify-center',
                                  isSelected ? 'bg-white' : 'bg-muted'
                                )}>
                                  <Icon className={cn(
                                    'h-6 w-6',
                                    isSelected ? 'text-gray-700' : 'text-muted-foreground'
                                  )} />
                                </div>
                                <div className="text-left">
                                  <h3 className="font-semibold text-lg">{role.title}</h3>
                                  {isSelected && (
                                    <div className="flex items-center gap-1 text-green-600">
                                      <Check className="h-4 w-4" />
                                      <span className="text-sm">Selected</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <p className="text-sm text-muted-foreground text-left">
                                {role.description}
                              </p>
                              
                              <div className="text-left">
                                <div className="text-sm font-medium mb-2">Benefits:</div>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                  {role.benefits.map((benefit, idx) => (
                                    <li key={idx} className="flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                      {benefit}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <ActionButton
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </ActionButton>

          <div className="flex gap-2">
            {ONBOARDING_STEPS.map((_, index) => (
              <div
                key={index}
                className={cn(
                  'w-2 h-2 rounded-full transition-colors',
                  index === currentStep ? 'bg-blue-500' : 'bg-gray-300'
                )}
              />
            ))}
          </div>

          <ActionButton
            onClick={handleNext}
            disabled={!canProceed}
            className="flex items-center gap-2"
          >
            {isLastStep ? 'Get Started' : 'Next'}
            <ArrowRight className="h-4 w-4" />
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
