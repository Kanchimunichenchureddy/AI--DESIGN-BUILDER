"""
Cross-Platform Export Service
Converts React/FastAPI apps to React Native, Flutter, and other platforms
"""

import json
import re
import logging
from typing import Dict, List, Any, Optional, Union
from abc import ABC, abstractmethod
from datetime import datetime
from dataclasses import dataclass, asdict
from enum import Enum

logger = logging.getLogger(__name__)


class Platform(Enum):
    """Supported export platforms"""
    WEB_REACT = "web_react"
    WEB_NEXTJS = "web_nextjs"
    MOBILE_REACT_NATIVE = "mobile_react_native"
    MOBILE_FLUTTER = "mobile_flutter"
    BACKEND_FASTAPI = "backend_fastapi"
    BACKEND_NODEJS = "backend_nodejs"
    BACKEND_EXPRESS = "backend_express"


class ComponentType(Enum):
    """Component types for conversion"""
    CONTAINER = "Container"
    TEXT = "Text"
    BUTTON = "Button"
    INPUT = "Input"
    IMAGE = "Image"
    CARD = "Card"
    MODAL = "Modal"
    NAVBAR = "Navbar"
    CHART = "Chart"
    FORM = "Form"


@dataclass
class ExportConfig:
    """Configuration for export process"""
    platform: Platform
    include_dependencies: bool = True
    include_styles: bool = True
    include_navigation: bool = True
    include_state_management: bool = True
    package_manager: str = "npm"  # npm, yarn, pnpm
    typescript: bool = True
    eslint: bool = True
    prettier: bool = True
    testing: bool = True
    hot_reload: bool = True


@dataclass
class ExportResult:
    """Result of export process"""
    success: bool
    platform: Platform
    files: Dict[str, str]  # filename -> content
    dependencies: List[str]
    dev_dependencies: List[str]
    scripts: Dict[str, str]
    configuration_files: Dict[str, str]
    instructions: str
    errors: List[str] = None


class BaseExporter(ABC):
    """Base class for platform exporters"""
    
    def __init__(self, config: ExportConfig):
        self.config = config
        
    @abstractmethod
    def export(self, app_data: Dict[str, Any]) -> ExportResult:
        """Export app to target platform"""
        pass
    
    @abstractmethod
    def convert_component(self, component: Dict[str, Any]) -> str:
        """Convert component to platform-specific code"""
        pass
    
    def generate_package_json(self, dependencies: List[str], dev_dependencies: List[str], scripts: Dict[str, str]) -> str:
        """Generate package.json"""
        package_data = {
            "name": "exported-app",
            "version": "1.0.0",
            "description": "App exported from AppForge",
            "main": "index.js",
            "scripts": scripts,
            "dependencies": {dep: "latest" for dep in dependencies},
            "devDependencies": {dep: "latest" for dep in dev_dependencies}
        }
        return json.dumps(package_data, indent=2)


class ReactNativeExporter(BaseExporter):
    """Exporter for React Native platform"""
    
    def export(self, app_data: Dict[str, Any]) -> ExportResult:
        """Export to React Native"""
        try:
            files = {}
            dependencies = [
                "react",
                "react-native",
                "@react-navigation/native",
                "@react-navigation/stack",
                "react-native-safe-area-context",
                "react-native-screens",
                "react-native-vector-icons",
                "react-native-async-storage",
                "react-native-chart-kit",
                "react-native-svg"
            ]
            
            dev_dependencies = [
                "@types/react",
                "@types/react-native",
                "metro-react-native-babel-preset",
                "react-native-flipper"
            ] if self.config.typescript else []
            
            scripts = {
                "start": "react-native start",
                "android": "react-native run-android",
                "ios": "react-native run-ios",
                "clean": "react-native clean"
            }
            
            # Generate main App component
            files["App.tsx" if self.config.typescript else "App.js"] = self._generate_main_app(app_data)
            
            # Generate components
            components = app_data.get("components", [])
            for component in components:
                component_code = self.convert_component(component)
                component_name = component.get("type", "Component")
                files[f"components/{component_name}.tsx" if self.config.typescript else f"components/{component_name}.js"] = component_code
            
            # Generate navigation
            if self.config.include_navigation:
                files["navigation/AppNavigator.tsx" if self.config.typescript else "navigation/AppNavigator.js"] = self._generate_navigation(app_data)
            
            # Generate styles
            if self.config.include_styles:
                files["styles/styles.js"] = self._generate_styles(app_data)
            
            # Generate state management
            if self.config.include_state_management:
                files["store/store.js"] = self._generate_store(app_data)
            
            # Configuration files
            configuration_files = {
                "package.json": self.generate_package_json(dependencies, dev_dependencies, scripts),
                "metro.config.js": self._generate_metro_config(),
                "index.js": self._generate_index_file(),
                "babel.config.js": self._generate_babel_config()
            }
            
            if self.config.typescript:
                configuration_files["tsconfig.json"] = self._generate_tsconfig()
            
            instructions = self._generate_instructions()
            
            return ExportResult(
                success=True,
                platform=Platform.MOBILE_REACT_NATIVE,
                files=files,
                dependencies=dependencies,
                dev_dependencies=dev_dependencies,
                scripts=scripts,
                configuration_files=configuration_files,
                instructions=instructions
            )
            
        except Exception as e:
            logger.error(f"React Native export failed: {e}")
            return ExportResult(
                success=False,
                platform=Platform.MOBILE_REACT_NATIVE,
                files={},
                dependencies=[],
                dev_dependencies=[],
                scripts={},
                configuration_files={},
                instructions="",
                errors=[str(e)]
            )
    
    def convert_component(self, component: Dict[str, Any]) -> str:
        """Convert React component to React Native"""
        component_type = component.get("type", "View")
        props = component.get("props", {})
        
        # Map React components to React Native equivalents
        type_mapping = {
            "Container": "View",
            "Text": "Text",
            "Button": "TouchableOpacity",
            "Input": "TextInput",
            "Image": "Image",
            "Card": "View",
            "Modal": "Modal"
        }
        
        rn_type = type_mapping.get(component_type, "View")
        
        # Generate component code
        component_name = f"{component_type}Component"
        
        # Convert styles
        style_props = self._convert_styles_to_rn(props)
        
        return f"""
import React from 'react';
import {{ {rn_type}, StyleSheet }} from 'react-native';

interface {component_name}Props {{
  {self._generate_prop_types(props)}
}}

export const {component_name}: React.FC<{component_name}Props> = (props) => {{
  return (
    <{rn_type} style={{[styles.container, props.style]}}>
      {self._generate_component_content(component, rn_type)}
    </{rn_type}>
  );
}};

const styles = StyleSheet.create({{
  container: {{
    {style_props}
  }}
}});
"""
    
    def _generate_main_app(self, app_data: Dict[str, Any]) -> str:
        """Generate main App component"""
        return """
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigation/AppNavigator';

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
"""
    
    def _generate_navigation(self, app_data: Dict[str, Any]) -> str:
        """Generate navigation setup"""
        return """
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';

const Stack = createStackNavigator();

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Details" component={DetailsScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
"""
    
    def _convert_styles_to_rn(self, props: Dict[str, Any]) -> str:
        """Convert CSS styles to React Native StyleSheet"""
        styles = []
        
        # Color conversions
        if props.get("backgroundColor"):
            styles.append(f"backgroundColor: '{props['backgroundColor']}'")
        if props.get("textColor"):
            styles.append(f"color: '{props['textColor']}'")
        
        # Size conversions
        if props.get("padding"):
            padding_value = re.findall(r'\d+', props["padding"])
            if padding_value:
                styles.append(f"padding: {padding_value[0]}")
        
        if props.get("margin"):
            margin_value = re.findall(r'\d+', props["margin"])
            if margin_value:
                styles.append(f"margin: {margin_value[0]}")
        
        # Border conversions
        if props.get("borderRadius"):
            radius_value = re.findall(r'\d+', props["borderRadius"])
            if radius_value:
                styles.append(f"borderRadius: {radius_value[0]}")
        
        # Layout conversions
        if props.get("direction") == "row":
            styles.append("flexDirection: 'row'")
        elif props.get("direction") == "column":
            styles.append("flexDirection: 'column'")
        
        return ",\n    ".join(styles)
    
    def _generate_prop_types(self, props: Dict[str, Any]) -> str:
        """Generate TypeScript prop types"""
        prop_types = []
        for key, value in props.items():
            if isinstance(value, str):
                prop_types.append(f"{key}?: string")
            elif isinstance(value, bool):
                prop_types.append(f"{key}?: boolean")
            elif isinstance(value, (int, float)):
                prop_types.append(f"{key}?: number")
        
        return ";\n  ".join(prop_types) + ";" if prop_types else ""
    
    def _generate_component_content(self, component: Dict[str, Any], rn_type: str) -> str:
        """Generate component content"""
        content = component.get("props", {}).get("content", "")
        if rn_type == "Text":
            return f"{{props.children || '{content}'}}"
        elif rn_type == "TextInput":
            return f"{{/* TextInput content */}}"
        else:
            return "{props.children}"
    
    def _generate_styles(self, app_data: Dict[str, Any]) -> str:
        """Generate global styles"""
        return """
import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
"""
    
    def _generate_store(self, app_data: Dict[str, Any]) -> str:
        """Generate state management store"""
        return """
import AsyncStorage from '@react-native-async-storage/async-storage';

class AppStore {
  private state: any = {};
  
  async setState(key: string, value: any) {
    this.state[key] = value;
    await AsyncStorage.setItem(key, JSON.stringify(value));
  }
  
  async getState(key: string) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting state:', error);
      return null;
    }
  }
}

export const appStore = new AppStore();
"""
    
    def _generate_metro_config(self) -> str:
        """Generate Metro config"""
        return """
module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};
"""
    
    def _generate_index_file(self) -> str:
        """Generate index.js file"""
        return """
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
"""
    
    def _generate_babel_config(self) -> str:
        """Generate Babel config"""
        return """
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
  ],
};
"""
    
    def _generate_tsconfig(self) -> str:
        """Generate TypeScript config"""
        return """
{
  "compilerOptions": {
    "target": "es6",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": [
    "src"
  ]
}
"""
    
    def _generate_instructions(self) -> str:
        """Generate setup instructions"""
        return """
# React Native App Setup Instructions

## Prerequisites
1. Install Node.js (v14 or higher)
2. Install React Native CLI: `npm install -g react-native-cli`
3. Install Android Studio and/or Xcode for platform-specific development

## Installation
1. Extract the exported files to a new directory
2. Run `npm install` to install dependencies
3. For iOS: `cd ios && pod install && cd ..`

## Running the App
- Android: `npm run android`
- iOS: `npm run ios`
- Metro bundler: `npm start`

## Project Structure
- App.tsx: Main app component
- components/: Reusable components
- navigation/: Navigation setup
- styles/: Global styles
- store/: State management

## Customization
- Modify components in the components/ directory
- Update styles in styles/styles.js
- Add new screens in screens/ directory
- Configure navigation in navigation/AppNavigator.tsx

## Build for Production
- Android: `cd android && ./gradlew assembleRelease`
- iOS: Open ios/YourApp.xcworkspace in Xcode and archive

## Troubleshooting
- Clear cache: `npx react-native start --reset-cache`
- Clean build: `npm run clean`
- Check React Native documentation for platform-specific issues
"""


class FlutterExporter(BaseExporter):
    """Exporter for Flutter platform"""
    
    def export(self, app_data: Dict[str, Any]) -> ExportResult:
        """Export to Flutter"""
        try:
            files = {}
            dependencies = [
                "flutter",
                "cupertino_icons",
                "provider",
                "http",
                "shared_preferences",
                "charts_flutter"
            ]
            
            dev_dependencies = [
                "flutter_test",
                "flutter_lints"
            ]
            
            scripts = {
                "build": "flutter build",
                "run": "flutter run",
                "test": "flutter test",
                "clean": "flutter clean"
            }
            
            # Generate main app
            files["lib/main.dart"] = self._generate_main_app(app_data)
            
            # Generate components
            components = app_data.get("components", [])
            for component in components:
                component_code = self.convert_component(component)
                component_name = component.get("type", "widget").lower()
                files[f"lib/widgets/{component_name}_widget.dart"] = component_code
            
            # Generate screens
            files["lib/screens/home_screen.dart"] = self._generate_home_screen(app_data)
            
            # Generate state management
            if self.config.include_state_management:
                files["lib/providers/app_provider.dart"] = self._generate_provider(app_data)
            
            # Configuration files
            configuration_files = {
                "pubspec.yaml": self._generate_pubspec(dependencies, dev_dependencies),
                "analysis_options.yaml": self._generate_analysis_options()
            }
            
            instructions = self._generate_flutter_instructions()
            
            return ExportResult(
                success=True,
                platform=Platform.MOBILE_FLUTTER,
                files=files,
                dependencies=dependencies,
                dev_dependencies=dev_dependencies,
                scripts=scripts,
                configuration_files=configuration_files,
                instructions=instructions
            )
            
        except Exception as e:
            logger.error(f"Flutter export failed: {e}")
            return ExportResult(
                success=False,
                platform=Platform.MOBILE_FLUTTER,
                files={},
                dependencies=[],
                dev_dependencies=[],
                scripts={},
                configuration_files={},
                instructions="",
                errors=[str(e)]
            )
    
    def convert_component(self, component: Dict[str, Any]) -> str:
        """Convert React component to Flutter Widget"""
        component_type = component.get("type", "Container")
        props = component.get("props", {})
        
        # Map React components to Flutter widgets
        type_mapping = {
            "Container": "Container",
            "Text": "Text",
            "Button": "ElevatedButton",
            "Input": "TextField",
            "Image": "Image",
            "Card": "Card",
            "Modal": "Dialog"
        }
        
        flutter_widget = type_mapping.get(component_type, "Container")
        widget_name = f"{component_type}Widget"
        
        return f"""
import 'package:flutter/material.dart';

class {widget_name} extends StatelessWidget {{
  const {widget_name}({{Key? key}}) : super(key: key);

  @override
  Widget build(BuildContext context) {{
    return {self._generate_flutter_widget(flutter_widget, props)};
  }}
}}
"""
    
    def _generate_flutter_widget(self, widget_type: str, props: Dict[str, Any]) -> str:
        """Generate Flutter widget code"""
        if widget_type == "Text":
            content = props.get("content", "Sample Text")
            return f"""Text(
      '{content}',
      style: TextStyle(
        fontSize: 16.0,
        color: Colors.black,
      ),
    )"""
        
        elif widget_type == "ElevatedButton":
            content = props.get("text", "Button")
            return f"""ElevatedButton(
      onPressed: () {{}},
      child: Text('{content}'),
    )"""
        
        elif widget_type == "TextField":
            placeholder = props.get("placeholder", "Enter text")
            return f"""TextField(
      decoration: InputDecoration(
        hintText: '{placeholder}',
        border: OutlineInputBorder(),
      ),
    )"""
        
        elif widget_type == "Container":
            bg_color = props.get("backgroundColor", "#ffffff")
            return f"""Container(
      decoration: BoxDecoration(
        color: Color(0xff{bg_color.replace('#', '')}),
        borderRadius: BorderRadius.circular(8.0),
      ),
      padding: EdgeInsets.all(16.0),
      child: Text('Container Content'),
    )"""
        
        else:
            return f"{widget_type}()"
    
    def _generate_main_app(self, app_data: Dict[str, Any]) -> str:
        """Generate main Flutter app"""
        return """
import 'package:flutter/material.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Exported App',
      theme: ThemeData(
        primarySwatch: Colors.blue,
      ),
      home: HomeScreen(),
    );
  }
}
"""
    
    def _generate_home_screen(self, app_data: Dict[str, Any]) -> str:
        """Generate home screen"""
        return """
import 'package:flutter/material.dart';

class HomeScreen extends StatefulWidget {
  @override
  _HomeScreenState createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Home'),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: <Widget>[
            Text(
              'Welcome to your exported app!',
              style: Theme.of(context).textTheme.headline6,
            ),
          ],
        ),
      ),
    );
  }
}
"""
    
    def _generate_provider(self, app_data: Dict[str, Any]) -> str:
        """Generate state management provider"""
        return """
import 'package:flutter/foundation.dart';

class AppProvider extends ChangeNotifier {
  String _title = 'App Title';
  
  String get title => _title;
  
  void setTitle(String newTitle) {
    _title = newTitle;
    notifyListeners();
  }
}
"""
    
    def _generate_pubspec(self, dependencies: List[str], dev_dependencies: List[str]) -> str:
        """Generate pubspec.yaml"""
        return f"""
name: exported_app
description: App exported from AppForge
version: 1.0.0+1

environment:
  sdk: ">=2.17.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
{chr(10).join(f"  {dep}: ^1.0.0" for dep in dependencies if dep != "flutter")}

dev_dependencies:
  flutter_test:
    sdk: flutter
{chr(10).join(f"  {dep}: ^1.0.0" for dep in dev_dependencies if dep != "flutter_test")}

flutter:
  uses-material-design: true
"""
    
    def _generate_analysis_options(self) -> str:
        """Generate analysis options"""
        return """
include: package:flutter_lints/flutter.yaml

linter:
  rules:
    prefer_const_constructors: true
    prefer_const_literals_to_create_immutables: true
"""
    
    def _generate_flutter_instructions(self) -> str:
        """Generate Flutter setup instructions"""
        return """
# Flutter App Setup Instructions

## Prerequisites
1. Install Flutter SDK
2. Install Android Studio and/or Xcode
3. Run `flutter doctor` to verify setup

## Installation
1. Extract the exported files to a new directory
2. Run `flutter pub get` to install dependencies

## Running the App
- All platforms: `flutter run`
- Specific platform: `flutter run -d <device_id>`
- Web: `flutter run -d chrome`

## Project Structure
- lib/main.dart: Main app entry point
- lib/screens/: App screens
- lib/widgets/: Reusable widgets
- lib/providers/: State management
- pubspec.yaml: Dependencies and configuration

## Build for Production
- Android: `flutter build apk`
- iOS: `flutter build ios`
- Web: `flutter build web`

## Customization
- Modify widgets in lib/widgets/
- Add new screens in lib/screens/
- Update state management in lib/providers/
- Configure themes in main.dart
"""


class CrossPlatformExportService:
    """Main service for cross-platform exports"""
    
    def __init__(self):
        self.exporters = {
            Platform.MOBILE_REACT_NATIVE: ReactNativeExporter,
            Platform.MOBILE_FLUTTER: FlutterExporter,
            # Add more exporters here
        }
    
    async def export_app(
        self, 
        app_data: Dict[str, Any], 
        target_platform: Platform,
        config: Optional[ExportConfig] = None
    ) -> ExportResult:
        """Export app to target platform"""
        
        if config is None:
            config = ExportConfig(platform=target_platform)
        
        if target_platform not in self.exporters:
            return ExportResult(
                success=False,
                platform=target_platform,
                files={},
                dependencies=[],
                dev_dependencies=[],
                scripts={},
                configuration_files={},
                instructions="",
                errors=[f"Platform {target_platform.value} not supported"]
            )
        
        try:
            exporter_class = self.exporters[target_platform]
            exporter = exporter_class(config)
            result = exporter.export(app_data)
            
            logger.info(f"Export to {target_platform.value} completed: {result.success}")
            return result
            
        except Exception as e:
            logger.error(f"Export failed: {e}")
            return ExportResult(
                success=False,
                platform=target_platform,
                files={},
                dependencies=[],
                dev_dependencies=[],
                scripts={},
                configuration_files={},
                instructions="",
                errors=[str(e)]
            )
    
    async def get_supported_platforms(self) -> List[Platform]:
        """Get list of supported export platforms"""
        return list(self.exporters.keys())
    
    async def validate_app_data(self, app_data: Dict[str, Any]) -> List[str]:
        """Validate app data for export"""
        errors = []
        
        if not app_data:
            errors.append("App data is empty")
            return errors
        
        if "components" not in app_data:
            errors.append("No components found in app data")
        
        components = app_data.get("components", [])
        if not isinstance(components, list):
            errors.append("Components must be a list")
        
        for i, component in enumerate(components):
            if not isinstance(component, dict):
                errors.append(f"Component {i} must be an object")
                continue
            
            if "type" not in component:
                errors.append(f"Component {i} missing type")
            
            if "props" not in component:
                errors.append(f"Component {i} missing props")
        
        return errors


# Global service instance
cross_platform_export_service = CrossPlatformExportService()