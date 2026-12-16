import React from 'react'
import { ScrollView, Text, View } from 'react-native'
import SafeAreaView from '@/components/SafeAreaView'
import { Ionicons } from '@expo/vector-icons'

const AboutPageScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1">
        <View className="px-5 mt-7">

            <Text className="mt-4 text-2xl font-bold text-foreground">
              Ahead Portal
            </Text>

            {/* <Text className="mt-2 text-sm text-muted-foreground">
              Version {APP_VERSION}
            </Text> */}

            <Text className="mt-4 text-center text-sm leading-6 text-muted-foreground">
              Ahead Portal provides users with convenient access
              to banking services, financial reports, account
              information and other operational tools.
            </Text>
          </View>

          {/* Features */}
          <View className="mt-4">
            <Text className="mb-4 text-lg font-bold text-foreground">
              Application Features
            </Text>
            </View>

            {/* {features.map((feature) => (
              <View
                key={feature.title}
                className="mb-3 flex-row items-start rounded-xl bg-muted p-4"
              >
                <Ionicons
                  name={feature.icon}
                  size={24}
                  color="#64748b"
                />

                <View className="ml-4 flex-1">
                  <Text className="font-semibold text-foreground">
                    {feature.title}
                  </Text>

                  <Text className="mt-1 text-sm leading-5 text-muted-foreground">
                    {feature.description}
                  </Text>
                </View>
              </View>
            ))}
          </View> */}

          {/* Developer Information */}
          <View className="mt-6 rounded-xl bg-muted p-4">
            <Text className="text-lg font-bold text-foreground">
              Application Information
            </Text>

            <View className="mt-4 flex-row justify-between">
              <Text className="text-muted-foreground">Application</Text>
              <Text className="font-medium text-foreground">
                Ahead Portal
              </Text>
            </View>

            <View className="mt-3 flex-row justify-between">
              <Text className="text-muted-foreground">Version</Text>
              {/* <Text className="font-medium text-foreground">
                {APP_VERSION}
              </Text> */}
            </View>

            <View className="mt-3 flex-row justify-between">
              <Text className="text-muted-foreground">Platform</Text>
              <Text className="font-medium text-foreground">
                Android / iOS
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View className="mt-8 items-center">
            <Text className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Ahead Portal.
            </Text>

            <Text className="mt-1 text-xs text-muted-foreground">
              All rights reserved.
            </Text>
          </View>
          </ScrollView>
    </SafeAreaView>
  )
}

export default AboutPageScreen