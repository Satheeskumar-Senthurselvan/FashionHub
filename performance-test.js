#!/usr/bin/env node
/**
 * Performance Load Testing Script
 * Tests website performance with multiple concurrent requests
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
const CONCURRENT_REQUESTS = 10;
const TOTAL_REQUESTS = 50;

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const request = http.get(url, (response) => {
      let data = '';
      const ttfb = Date.now() - startTime;
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        const totalTime = Date.now() - startTime;
        resolve({
          statusCode: response.statusCode,
          ttfb,
          totalTime,
          size: data.length,
          headers: response.headers
        });
      });
    });
    
    request.on('error', (error) => {
      reject(error);
    });
    
    request.setTimeout(10000, () => {
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function runLoadTest() {
  console.log('🚀 Starting Load Test...\n');
  console.log(`Configuration:`);
  console.log(`- Base URL: ${BASE_URL}`);
  console.log(`- Concurrent Requests: ${CONCURRENT_REQUESTS}`);
  console.log(`- Total Requests: ${TOTAL_REQUESTS}\n`);
  
  const results = [];
  const errors = [];
  
  // Warm-up request
  console.log('🔥 Warm-up request...');
  try {
    await makeRequest(BASE_URL);
    console.log('✅ Warm-up complete\n');
  } catch (error) {
    console.log('⚠️ Warm-up failed:', error.message, '\n');
  }
  
  // Run load test
  console.log('📊 Running load test...\n');
  
  for (let i = 0; i < TOTAL_REQUESTS; i += CONCURRENT_REQUESTS) {
    const batch = [];
    for (let j = 0; j < CONCURRENT_REQUESTS && (i + j) < TOTAL_REQUESTS; j++) {
      batch.push(makeRequest(BASE_URL).catch(error => ({ error: error.message })));
    }
    
    const batchResults = await Promise.all(batch);
    batchResults.forEach(result => {
      if (result.error) {
        errors.push(result);
      } else {
        results.push(result);
      }
    });
    
    process.stdout.write(`\rProgress: ${Math.min(i + CONCURRENT_REQUESTS, TOTAL_REQUESTS)}/${TOTAL_REQUESTS} requests`);
  }
  
  console.log('\n\n📈 Results:\n');
  
  if (results.length === 0) {
    console.log('❌ No successful requests');
    return;
  }
  
  // Calculate statistics
  const ttfbValues = results.map(r => r.ttfb);
  const totalTimeValues = results.map(r => r.totalTime);
  const sizes = results.map(r => r.size);
  
  const stats = {
    total: results.length,
    errors: errors.length,
    successRate: ((results.length / TOTAL_REQUESTS) * 100).toFixed(2),
    
    ttfb: {
      min: Math.min(...ttfbValues),
      max: Math.max(...ttfbValues),
      avg: (ttfbValues.reduce((a, b) => a + b, 0) / ttfbValues.length).toFixed(2),
      p50: ttfbValues.sort((a, b) => a - b)[Math.floor(ttfbValues.length * 0.5)],
      p95: ttfbValues.sort((a, b) => a - b)[Math.floor(ttfbValues.length * 0.95)],
      p99: ttfbValues.sort((a, b) => a - b)[Math.floor(ttfbValues.length * 0.99)],
    },
    
    totalTime: {
      min: Math.min(...totalTimeValues),
      max: Math.max(...totalTimeValues),
      avg: (totalTimeValues.reduce((a, b) => a + b, 0) / totalTimeValues.length).toFixed(2),
      p50: totalTimeValues.sort((a, b) => a - b)[Math.floor(totalTimeValues.length * 0.5)],
      p95: totalTimeValues.sort((a, b) => a - b)[Math.floor(totalTimeValues.length * 0.95)],
      p99: totalTimeValues.sort((a, b) => a - b)[Math.floor(totalTimeValues.length * 0.99)],
    },
    
    size: {
      min: Math.min(...sizes),
      max: Math.max(...sizes),
      avg: (sizes.reduce((a, b) => a + b, 0) / sizes.length).toFixed(0),
    }
  };
  
  console.log(`✅ Successful Requests: ${stats.total}/${TOTAL_REQUESTS} (${stats.successRate}%)`);
  if (stats.errors > 0) {
    console.log(`❌ Errors: ${stats.errors}`);
  }
  console.log('');
  
  console.log('⏱️  Time to First Byte (TTFB):');
  console.log(`   Min:    ${stats.ttfb.min}ms`);
  console.log(`   Max:    ${stats.ttfb.max}ms`);
  console.log(`   Avg:    ${stats.ttfb.avg}ms`);
  console.log(`   P50:    ${stats.ttfb.p50}ms`);
  console.log(`   P95:    ${stats.ttfb.p95}ms`);
  console.log(`   P99:    ${stats.ttfb.p99}ms`);
  console.log('');
  
  console.log('⏱️  Total Response Time:');
  console.log(`   Min:    ${stats.totalTime.min}ms`);
  console.log(`   Max:    ${stats.totalTime.max}ms`);
  console.log(`   Avg:    ${stats.totalTime.avg}ms`);
  console.log(`   P50:    ${stats.totalTime.p50}ms`);
  console.log(`   P95:    ${stats.totalTime.p95}ms`);
  console.log(`   P99:    ${stats.totalTime.p99}ms`);
  console.log('');
  
  console.log('📦 Response Size:');
  console.log(`   Min:    ${(stats.size.min / 1024).toFixed(2)} KB`);
  console.log(`   Max:    ${(stats.size.max / 1024).toFixed(2)} KB`);
  console.log(`   Avg:    ${(stats.size.avg / 1024).toFixed(2)} KB`);
  console.log('');
  
  // Performance rating
  const avgTTFB = parseFloat(stats.ttfb.avg);
  const avgTotal = parseFloat(stats.totalTime.avg);
  
  console.log('🎯 Performance Rating:');
  if (avgTTFB < 100) {
    console.log('   TTFB: ✅ Excellent (< 100ms)');
  } else if (avgTTFB < 200) {
    console.log('   TTFB: ✅ Good (< 200ms)');
  } else if (avgTTFB < 500) {
    console.log('   TTFB: ⚠️  Fair (< 500ms)');
  } else {
    console.log('   TTFB: ❌ Poor (> 500ms)');
  }
  
  if (avgTotal < 200) {
    console.log('   Total: ✅ Excellent (< 200ms)');
  } else if (avgTotal < 500) {
    console.log('   Total: ✅ Good (< 500ms)');
  } else if (avgTotal < 1000) {
    console.log('   Total: ⚠️  Fair (< 1s)');
  } else {
    console.log('   Total: ❌ Poor (> 1s)');
  }
  console.log('');
}

// Run the test
runLoadTest().catch(console.error);

