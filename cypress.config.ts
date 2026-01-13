import fs from 'node:fs';
import path from 'node:path';
import fixOn from 'cypress-on-fix';
import { defineConfig } from 'cypress';
import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import mochawesomeReporterPlugin from 'cypress-mochawesome-reporter/plugin';
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';

const adminPassword = randomPassword();
const ownerPassword = randomPassword();

export default defineConfig({
    e2e: {
        specPattern: 'cypress/e2e/**/*.feature',
        video: true,
        chromeWebSecurity: false,
        pageLoadTimeout: 300000,
        defaultCommandTimeout: 20000,
        requestTimeout: 20000,
        responseTimeout: 60000,
        testIsolation: true,
        baseUrl: 'https://dashboard.localtest.me/v2/',
        reporter: 'cypress-mochawesome-reporter',
        reporterOptions: {
            cdn: true,
            charts: true,
            showPending: false,
            reportTitle: 'Mambo E2E Test Report',
        },
        async setupNodeEvents(on, config) {
            on = fixOn(on);

            // Cucumber
            await addCucumberPreprocessorPlugin(on, config);
            on(
                'file:preprocessor',
                createBundler({ plugins: [createEsbuildPlugin(config)] }),
            );

            // Mochawesome reporting
            mochawesomeReporterPlugin(on);

            config.reporterOptions.reportDir = path.join(
                config.projectRoot,
                'report',
            );

            // Configure download path (used for testing reports)
            const downloadsFolder = path.join(
                config.projectRoot,
                'cypress',
                'downloads',
            );

            on('before:browser:launch', (_browser, launchOptions) => {
                // Ensure nested objects exist
                launchOptions.preferences ??= {};
                launchOptions.preferences.default ??= {};

                // Set download folder
                launchOptions.preferences.default.download = {
                    prompt_for_download: false,
                    default_directory: downloadsFolder,
                };

                return launchOptions;
            });

            on('task', {
                findDynamicDownload({ fileprefix }) {
                    const files = fs
                        .readdirSync(downloadsFolder)
                        .filter(
                            (f) =>
                                f.startsWith(fileprefix) && f.endsWith('.csv'),
                        );

                    if (files.length === 0) return null;

                    files.sort((a, b) => {
                        const tA = fs.statSync(
                            path.join(downloadsFolder, a),
                        ).mtimeMs;
                        const tB = fs.statSync(
                            path.join(downloadsFolder, b),
                        ).mtimeMs;
                        return tB - tA; // newest first
                    });

                    return path.join(downloadsFolder, files[0]);
                },
            });

            return config;
        },
    },
    env: {
        Team: 'Automation-Test',
        Slug: 'automation-test',
        reseller_email: 'snehanshu@mamboemm.com',
        reseller_password: adminPassword,
        reseller_name: 'Snehanshu',
        admin_email: 'snehanshu@mamboemm.com',
        admin_password: adminPassword,
        admin_new_password: randomPassword(),
        admin_reset_password: adminPassword,
        admin_name: 'Snehanshu',
        owner_email: 'automation-tester@socialmobile.com',
        owner_password: ownerPassword,
        owner_new_password: randomPassword(),
        owner_reset_password: ownerPassword,
        owner_name: 'automation-tester',
        newuser_email: 'newuser@ext.socialmobile.com',
        newuser_password: randomPassword(),
        newuser_name: 'newuser',
    },
});

/** Function to generate random passwords */
function randomPassword(length = 12): string {
    const upperCase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerCase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '@#$&*';

    const allChars = upperCase + lowerCase + numbers + symbols;

    // Ensure password has at least one of each type
    let password = '';
    password += upperCase[Math.floor(Math.random() * upperCase.length)];
    password += lowerCase[Math.floor(Math.random() * lowerCase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];

    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle the password
    return password
        .split('')
        .sort(() => Math.random() - 0.5)
        .join('');
}
