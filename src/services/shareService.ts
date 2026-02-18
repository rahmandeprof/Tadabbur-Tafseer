/**
 * Share Service — Capture a view as an image and share
 */

import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { View } from 'react-native';

/**
 * Captures a React Native view as a PNG image and opens the share sheet.
 */
export async function captureAndShare(viewRef: RefObject<View | null>): Promise<void> {
    if (!viewRef.current) return;

    try {
        const uri = await captureRef(viewRef, {
            format: 'png',
            quality: 1,
            result: 'tmpfile',
        });

        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
            await Sharing.shareAsync(uri, {
                mimeType: 'image/png',
                dialogTitle: 'Share your reflection',
                UTI: 'public.png',
            });
        }
    } catch (error) {
        console.warn('Failed to capture or share:', error);
    }
}
