import { View, Text, ActivityIndicator } from 'react-native'
import React from 'react'

const Loading = () => {
    return (
        <View>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text className="mt-3 text-gray-600">
                Loading report...
            </Text>
        </View>
    )
}

export default Loading