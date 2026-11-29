-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.pessoa (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  nome character varying NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  CONSTRAINT pessoa_pkey PRIMARY KEY (id)
);
CREATE TABLE public.dupla_habitual (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  pessoa_id_1 integer NOT NULL,
  pessoa_id_2 integer NOT NULL,
  CONSTRAINT dupla_habitual_pkey PRIMARY KEY (id),
  CONSTRAINT dupla_habitual_pessoa_id_1_fkey FOREIGN KEY (pessoa_id_1) REFERENCES public.pessoa(id),
  CONSTRAINT dupla_habitual_pessoa_id_2_fkey FOREIGN KEY (pessoa_id_2) REFERENCES public.pessoa(id)
);
CREATE TABLE public.produto (
  id integer NOT NULL DEFAULT nextval('produto_id_seq'::regclass),
  nome character varying NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  CONSTRAINT produto_pkey PRIMARY KEY (id)
);
CREATE TABLE public.maquina (
  id integer NOT NULL DEFAULT nextval('maquina_id_seq'::regclass),
  linha integer NOT NULL,
  tag character varying,
  ativo boolean NOT NULL DEFAULT true,
  CONSTRAINT maquina_pkey PRIMARY KEY (id)
);
CREATE TABLE public.escala (
  id integer NOT NULL DEFAULT nextval('escala_id_seq'::regclass),
  data date NOT NULL UNIQUE,
  salvo_em timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT escala_pkey PRIMARY KEY (id)
);
CREATE TABLE public.escala_maquina (
  id integer NOT NULL DEFAULT nextval('escala_maquina_id_seq'::regclass),
  escala_id integer NOT NULL,
  maquina_id integer NOT NULL,
  produto_id integer,
  CONSTRAINT escala_maquina_pkey PRIMARY KEY (id),
  CONSTRAINT escala_maquina_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produto(id),
  CONSTRAINT escala_maquina_escala_id_fkey FOREIGN KEY (escala_id) REFERENCES public.escala(id),
  CONSTRAINT escala_maquina_maquina_id_fkey1 FOREIGN KEY (maquina_id) REFERENCES public.maquina(id)
);
CREATE TABLE public.escala_pessoa (
  id integer NOT NULL DEFAULT nextval('escala_pessoa_id_seq'::regclass),
  escala_id integer NOT NULL,
  escala_maquina_id integer NOT NULL,
  pessoa_id integer NOT NULL,
  CONSTRAINT escala_pessoa_pkey PRIMARY KEY (id),
  CONSTRAINT escala_pessoa_pessoa_id_fkey FOREIGN KEY (pessoa_id) REFERENCES public.pessoa(id),
  CONSTRAINT escala_pessoa_escala_maquina_id_escala_id_fkey FOREIGN KEY (escala_maquina_id) REFERENCES public.escala_maquina(id),
  CONSTRAINT escala_pessoa_escala_maquina_id_escala_id_fkey FOREIGN KEY (escala_id) REFERENCES public.escala_maquina(escala_id)
);