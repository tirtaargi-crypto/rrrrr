plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.sabiq.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.sabiq.app"
        minSdk = 26
        targetSdk = 34
        versionCode = 2
        versionName = "1.1.0"
    }

    signingConfigs {
        create("sabiq") {
            // keystore tetap di repo, supaya setiap build punya tanda tangan sama (bisa update tanpa uninstall)
            storeFile = file("sabiq.jks")
            storePassword = "sabiq123"
            keyAlias = "sabiq"
            keyPassword = "sabiq123"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("sabiq")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.webkit:webkit:1.11.0")
}
