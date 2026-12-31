import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { VideoView, useVideoPlayer } from 'expo-video';
import { WebView } from 'react-native-webview';
import { ENV } from '@/config/env';
import { useTheme } from '@/theme/useTheme';

type OverviewBlock =
  | { type: 'heading'; text: string; level: 1 | 2 | 3 }
  | { type: 'paragraph'; text: string }
  | { type: 'bullet'; text: string };

interface ParsedVideo {
  mp4: string;
  poster?: string;
}

function resolveMediaUrl(url: string): string {
  const trimmed = url.trim().replace(/\/storage\/+storage\//g, '/storage/');
  if (trimmed.startsWith('/storage/')) {
    return `${ENV.apiBaseUrl}${trimmed}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
      .replace(/^https?:\/\/[^/]+\/storage\//, `${ENV.apiBaseUrl}/storage/`)
      .replace(/\/storage\/+storage\//g, '/storage/');
  }
  return `${ENV.apiBaseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&mdash;|&#8212;/gi, '—')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCourseOverview(rawHtml: string): {
  blocks: OverviewBlock[];
  videos: ParsedVideo[];
  vimeos: string[];
} {
  let safe = rawHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '');

  const videos: ParsedVideo[] = [];
  safe = safe.replace(/\[video([^\]]*)\]\[\/video\]/gi, (_match, attrs: string) => {
    const mp4Match = attrs.match(/mp4=["']([^"']+)["']/i);
    const posterMatch = attrs.match(/poster=["']([^"']+)["']/i);
    if (mp4Match?.[1]) {
      videos.push({
        mp4: resolveMediaUrl(mp4Match[1]),
        poster: posterMatch?.[1] ? resolveMediaUrl(posterMatch[1]) : undefined,
      });
    }
    return '';
  });

  safe = safe.replace(
    /<video([^>]*)>[\s\S]*?<\/video>/gi,
    (_match, attrs: string) => {
      const srcMatch = attrs.match(/src=["']([^"']+)["']/i);
      const posterMatch = attrs.match(/poster=["']([^"']+)["']/i);
      if (srcMatch?.[1]) {
        videos.push({
          mp4: resolveMediaUrl(srcMatch[1]),
          poster: posterMatch?.[1] ? resolveMediaUrl(posterMatch[1]) : undefined,
        });
      }
      return '';
    }
  );

  const vimeos: string[] = [];
  safe = safe.replace(
    /<iframe[^>]+src=["'](https:\/\/player\.vimeo\.com\/[^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi,
    (_match, src: string) => {
      vimeos.push(src);
      return '';
    }
  );

  const blocks: OverviewBlock[] = [];
  const tokenRegex = /<(h1|h2|h3|h4|li|p)[^>]*>([\s\S]*?)<\/\1>/gi;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(safe)) !== null) {
    const tag = match[1].toLowerCase();
    const innerText = decodeHtmlEntities(
      match[2].replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
    );

    if (!innerText) continue;

    if (tag === 'h1') {
      blocks.push({ type: 'heading', text: innerText, level: 1 });
    } else if (tag === 'h2') {
      blocks.push({ type: 'heading', text: innerText, level: 2 });
    } else if (tag === 'h3' || tag === 'h4') {
      blocks.push({ type: 'heading', text: innerText, level: 3 });
    } else if (tag === 'li') {
      blocks.push({ type: 'bullet', text: innerText });
    } else {
      blocks.push({ type: 'paragraph', text: innerText });
    }
  }

  if (blocks.length === 0) {
    const plain = decodeHtmlEntities(safe.replace(/<[^>]+>/g, ''));
    if (plain) {
      blocks.push({ type: 'paragraph', text: plain });
    }
  } else {
    // Also capture any loose text blocks before/between tags (common in WP blog HTML)
    const strippedTags = safe
      .replace(/<(h1|h2|h3|h4|li|p|ul|ol)[^>]*>[\s\S]*?<\/\1>/gi, '\n')
      .replace(/<[^>]+>/g, '');
    const extraParagraphs = strippedTags
      .split(/\n{2,}/)
      .map((s) => decodeHtmlEntities(s))
      .filter((s) => s.length > 0 && s !== '&nbsp;');
    if (blocks.length < 3 && extraParagraphs.length > 0) {
      blocks.unshift(...extraParagraphs.map((text) => ({ type: 'paragraph' as const, text })));
    }
  }

  return { blocks, videos, vimeos };
}

function CoursePreviewVideoCard({ video }: { video: ParsedVideo }) {
  const { colors } = useTheme();
  const [playing, setPlaying] = useState(false);
  const player = useVideoPlayer(playing ? video.mp4 : null, (p) => {
    p.play();
  });

  if (playing) {
    return (
      <View className="h-[210px] rounded-card overflow-hidden bg-black border border-border">
        <VideoView
          player={player}
          style={{ width: '100%', height: '100%' }}
          nativeControls
          allowsPictureInPicture
        />
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => setPlaying(true)}
      accessibilityRole="button"
      accessibilityLabel="Play course preview video"
      className="h-[210px] rounded-card overflow-hidden bg-secondary border border-border relative active:opacity-90"
    >
      {video.poster ? (
        <Image
          source={{ uri: video.poster }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
        />
      ) : null}
      <View className="absolute inset-0 bg-black/45 items-center justify-center p-4">
        <View className="w-14 h-14 rounded-full bg-primary items-center justify-center mb-2.5">
          <Ionicons name="play" size={26} color={colors.onPrimary} style={{ marginLeft: 3 }} />
        </View>
        <Text className="font-poppins-semibold text-[14px] text-white">
          Watch Course Video
        </Text>
      </View>
    </Pressable>
  );
}

export function RichCourseOverview({ html }: { html: string }) {
  const { blocks, videos, vimeos } = useMemo(() => parseCourseOverview(html), [html]);

  if (blocks.length === 0 && videos.length === 0 && vimeos.length === 0) {
    return null;
  }

  return (
    <View className="gap-3">
      {videos.map((v, idx) => (
        <CoursePreviewVideoCard key={`vid-${idx}`} video={v} />
      ))}

      {vimeos.map((vimeoUrl, idx) => (
        <View
          key={`vimeo-${idx}`}
          className="h-[210px] rounded-card overflow-hidden bg-black border border-border"
        >
          <WebView
            source={{ uri: vimeoUrl }}
            allowsFullscreenVideo
            javaScriptEnabled
          />
        </View>
      ))}

      {blocks.length > 0 ? (
        <View className="bg-surface border border-border rounded-card p-4 gap-2">
          {blocks.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <Text
                  key={idx}
                  className={`font-poppins-bold text-ink ${
                    idx > 0 ? 'mt-2' : ''
                  } ${
                    block.level === 1
                      ? 'text-[17px] leading-[24px]'
                      : block.level === 2
                        ? 'text-[15px] leading-[22px]'
                        : 'text-[14px] leading-[20px]'
                  }`}
                >
                  {block.text}
                </Text>
              );
            }

            if (block.type === 'bullet') {
              return (
                <View key={idx} className="flex-row items-start gap-2.5 pl-1">
                  <View className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                  <Text className="font-poppins text-[13px] leading-[20px] text-muted flex-1">
                    {block.text}
                  </Text>
                </View>
              );
            }

            return (
              <Text
                key={idx}
                className="font-poppins text-[14px] leading-[21px] text-muted"
              >
                {block.text}
              </Text>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
