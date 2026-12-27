# Preserve Firestore models & annotations under R8 minification
-keep @androidx.annotation.Keep class * { *; }
-keepclassmembers class * {
    @androidx.annotation.Keep *;
}
-keep class com.example.data.** { *; }
-keepattributes Signature,RuntimeVisibleAnnotations,AnnotationDefault,InnerClasses,EnclosingMethod

# Firebase Firestore / Auth / Credential Manager safety rules
-keep class com.google.firebase.firestore.** { *; }
-keep class androidx.credentials.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }
-dontwarn com.google.firebase.**
-dontwarn io.grpc.**
-dontwarn okhttp3.**
-dontwarn okio.**
