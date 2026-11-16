# ProGuard rules for Sentinel AI Android Application
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.sentinelai.safety.SentinelWebAppInterface { *; }
