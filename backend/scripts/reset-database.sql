-- Script pour réinitialiser la base de données
-- ATTENTION : Cela supprime TOUTES les données !

-- Supprimer toutes les tables dans l'ordre inverse des dépendances
DROP TABLE IF EXISTS tenant_join_requests CASCADE;
DROP TABLE IF EXISTS invitations CASCADE;
DROP TABLE IF EXISTS user_tenants CASCADE;
DROP TABLE IF EXISTS tenants CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Supprimer les types ENUM
DROP TYPE IF EXISTS join_request_status CASCADE;
DROP TYPE IF EXISTS invitation_status CASCADE;

-- Supprimer la table de tracking des migrations
DROP TABLE IF EXISTS pgmigrations CASCADE;

-- Afficher les tables restantes
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
