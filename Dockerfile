# «Tangani ushla!» — web o'yin ustaxonasi (Railway uchun)
FROM php:8.3-apache

# PHP ning ishlab chiqarish sozlamalari: xatolar ekranga emas, jurnalga yoziladi
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY public/  /var/www/html/
COPY app/     /var/www/app/
COPY start.sh /usr/local/bin/start.sh

RUN sed -i 's/\r$//' /usr/local/bin/start.sh \
 && chmod +x /usr/local/bin/start.sh \
 && mkdir -p /var/www/app/data \
 && chown -R www-data:www-data /var/www/app/data \
 && printf 'ServerName localhost\nServerTokens Prod\nServerSignature Off\n' > /etc/apache2/conf-available/ustaxona.conf \
 && a2enconf ustaxona

EXPOSE 8080
CMD ["/usr/local/bin/start.sh"]
