# Overview

Este proveedor ofrece una solución de navegación para aplicaciones React Native utilizando React Navigation. Proporciona un contenedor de navegación raíz y un navegador de pila nativa para gestionar la navegación entre pantallas.

## Native Stack Navigator vs Stack Navigator

`@react-navigation/native-stack`: Utiliza APIs nativas de la plataforma (como UINavigationController en iOS y Fragment en Android). Esto significa que ofrece el mismo comportamiento y rendimiento que las aplicaciones construidas de forma nativa. Su principal desventaja es que es menos personalizable.

`@react-navigation/stack`: Es una implementación basada en JavaScript. Aunque utiliza APIs nativas para animaciones y gestos, su rendimiento puede no ser tan rápido como el de una implementación completamente nativa. Su principal ventaja es que es más personalizable, lo que lo convierte en una opción adecuada si necesitas un aspecto o comportamiento muy específico para tu aplicación que no es posible lograr con el navegador nativo.
