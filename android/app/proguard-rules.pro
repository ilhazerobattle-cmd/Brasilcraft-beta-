# Keep native Android WebView entry activity intact
-keep class com.brasilcraft.app.MainActivity { *; }

# Ponte JS<->nativo: nunca renomear/remover a classe nem os metodos
# anotados, senao o JS nao encontra a ponte dentro do APK.
-keep class com.brasilcraft.app.MainActivity$MouseBridge { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
