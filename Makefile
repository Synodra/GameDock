.PHONY: help install dev build preview typecheck smoke check clean

# Default target: show available commands
help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

dev: ## Start Vite dev server
	npm run dev

build: ## Build for production into dist/
	npm run build

preview: ## Preview the production build locally
	npm run preview

typecheck: ## Type-check all TS sources
	npm run typecheck

smoke: ## Run the Yahtzee game-logic smoke test
	npm run smoke

check: typecheck smoke build ## Full check pass (typecheck, smoke, build)

clean: ## Remove build output and dependencies
	rm -rf dist dist-ssr node_modules